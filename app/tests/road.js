// Black-box tests of `npm run road -- <command>`, written from specs/015-road.md alone:
// the command line, files, exit codes, stdout and stderr, each case in a throwaway copy of the project.
// Most cases start the script directly, which is what `npm run road` does. A few go through npm.
// A state that costs commands is made once, and each case that needs it gets its own clone.
// Usage: npm run test:road [-- <part of a test name>]
import assert from 'node:assert/strict'
import {execFile, spawn, execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {basename, dirname, join, relative} from 'node:path'
import {pathToFileURL} from 'node:url'
import {copyProject} from './copy.js'
import {fixtures, recordFor} from './road-fixtures.js'

if (!JSON.parse(readFileSync(new URL('../package.json', import.meta.url))).scripts.road) {
  console.log('The command is missing: app/package.json has no "road" script, so `npm run road` cannot run. No road test ran.')
  process.exit(1)
}

const PB = 'progress-bar', ACC = 'accordion', STEPS = ['contract','start','build','test','newcomer','worker','review','publish']
const area = 'ui-ux'
const file = {
  contract:id => `knowledge/contracts/${id}.json`, record:id => `knowledge/concepts/${id}.json`,
  scene:id => `app/src/scenes/${area}/${id}.js`, checks:id => `knowledge/checks/${id}.json`, verdicts:id => `knowledge/verdicts/${id}.json`
}
const LIBRARY = 'app/src/generated/library.json', VECTORS = 'app/public/search/vectors.json'

// Files.
const has = (copy, path) => existsSync(join(copy, path))
const text = (copy, path) => readFileSync(join(copy, path), 'utf8')
const json = (copy, path) => JSON.parse(text(copy, path))
const put = (copy, path, data) => {
  mkdirSync(dirname(join(copy, path)), {recursive:true})
  writeFileSync(join(copy, path), typeof data === 'string' ? data : JSON.stringify(data, null, 2) + '\n')
}
const edit = (copy, path, change) => { const data = json(copy, path); change(data); put(copy, path, data) }
const remove = (copy, path) => rmSync(join(copy, path), {recursive:true, force:true})
const walk = folder => !existsSync(folder) ? [] : readdirSync(folder, {withFileTypes:true}).flatMap(entry =>
  entry.isDirectory() ? walk(join(folder, entry.name)) : [join(folder, entry.name)])
// Everything in the project that is not a passing file.
const state = copy => Object.fromEntries(['knowledge','specs','app/src','app/scripts','app/tests', VECTORS, 'app/package.json']
  .flatMap(path => statSync(join(copy, path), {throwIfNoEntry:false})?.isFile() ? [join(copy, path)] : walk(join(copy, path)))
  .map(path => [relative(copy, path), createHash('sha1').update(readFileSync(path)).digest('hex')]))

// Copies. Each test gets its own clone, so that tests can run at the same time. A clone does not block
// the other tests. The name of a clone is a long word that no random or hexadecimal name can hold.
const work = realpathSync(mkdtempSync(join(tmpdir(), 'road-test-')))
let count = 0
const run = (command, args, options) => new Promise((done, fail) =>
  execFile(command, args, {maxBuffer:64 << 20, ...options}, (error, out) => error ? fail(error) : done(out)))
async function clone(from) {
  const source = await from, to = join(work, 'throwaway-copy-' + ++count)
  if (process.platform === 'darwin') await run('cp', ['-Rc', source, to])
  else cpSync(source, to, {recursive:true, verbatimSymlinks:true})
  done.set(to, done.get(source) ?? 0)
  return to
}
const osTemp = join(work, 'os-temp')
mkdirSync(osTemp)
const once = make => { let made; return () => made ??= make() }

// Commands. Some run at a time. None gets an input, so one that asks a question fails.
// A copy that already ran more commands goes first: the long chains set the time of the whole run.
let free = 10
const waiting = [], done = new Map()
async function slot(run, rank = 0) {
  if (free) free--
  else await new Promise(go => {
    const at = waiting.findIndex(other => other.rank < rank)
    waiting.splice(at < 0 ? waiting.length : at, 0, {rank, go})
  })
  try { return await run() }
  finally { waiting.length ? waiting.shift().go() : free++ }
}
const turn = (copy, run) => { const rank = done.get(copy) ?? 0; done.set(copy, rank + 1); return slot(run, rank) }
const start = (command, prefix) => (copy, ...args) => new Promise((done, fail) => {
  const child = execFile(command, [...prefix, ...args], {cwd:join(copy, 'app'), timeout:300000, maxBuffer:64 << 20, env:{...process.env, TMPDIR:osTemp + '/', FORCE_COLOR:'0', NO_COLOR:'1'}},
    (error, out, err) => {
      if (error?.killed) return fail(new Error(`road ${args.join(' ')} did not end within 300 s`))
      done({code:error ? error.code : 0, out, err, all:out + err, args:args.join(' ')})
    })
  child.stdin.end()
})
const direct = start(process.execPath, ['scripts/road.js'])
const road = (copy, ...args) => turn(copy, () => direct(copy, ...args))
const npmRoad = (copy, ...args) => turn(copy, () => start('npm', ['run', '--silent', 'road', '--'])(copy, ...args))
const shown = r => `road ${r.args} -> exit ${r.code}\n${r.all.trim().split('\n').slice(-8).join('\n')}`
async function ok(copy, ...args) {
  const r = await road(copy, ...args)
  assert.equal(r.code, 0, shown(r))
  return r
}
// A failure exits with 1 and names one of these.
async function refused(copy, args, ...names) {
  const r = await road(copy, ...args)
  assert.equal(r.code, 1, shown(r))
  if (names.length) assert(names.some(name => r.all.includes(name)), `the message names none of ${names.join(', ')}\n${shown(r)}`)
  return r
}
async function steps(copy) {
  const r = await ok(copy, 'next')
  const found = {}
  for (const line of r.out.split('\n')) {
    const match = line.match(new RegExp(`^([a-z0-9-]+)\\s+(${STEPS.join('|')})\\s+(\\S.*)$`))
    if (!match) continue
    assert(!found[match[1]], 'two lines for ' + match[1] + '\n' + r.out)
    found[match[1]] = {step:match[2], command:match[3]}
  }
  return {found, ...r}
}
async function isAt(copy, id, step) {
  const r = await steps(copy)
  assert.equal(r.found[id]?.step, step, `next should say ${step} for ${id}\n${shown(r)}`)
  return r
}

// The starting point, whatever the project holds now: only the entries from before the road, no links
// to later ones, a category without such an entry only planned, and generated files that match.
const legacy = JSON.parse(readFileSync(new URL('legacy-entries.json', import.meta.url)))
const pristine = copyProject()
const base = once(async () => {
  const copy = await clone(pristine)
  for (const folder of ['contracts','checks','verdicts']) remove(copy, 'knowledge/' + folder)
  const used = new Set()
  for (const path of walk(join(copy, 'knowledge/concepts')).map(path => relative(copy, path))) {
    const id = basename(path, '.json')
    if (!legacy[id]) { remove(copy, path); continue }
    edit(copy, path, record => {
      record.links = record.links.filter(link => legacy[link.to])
      for (const use of record.uses) used.add(use.area + '/' + use.category)
    })
  }
  // A source that only a later entry cited goes too.
  const records = walk(join(copy, 'knowledge/concepts')).map(path => readFileSync(path, 'utf8')).join('')
  edit(copy, 'knowledge/sources.json', sources => sources.splice(0, sources.length, ...sources.filter(source => records.includes(JSON.stringify(source.id)))))
  for (const path of walk(join(copy, 'app/src/scenes'))) {
    const name = basename(path, '.js')
    if (dirname(path) !== join(copy, 'app/src/scenes') && !name.startsWith('_') && !legacy[name]) rmSync(path)
  }
  edit(copy, 'knowledge/areas.json', areas => {
    for (const a of areas) {
      const unused = a.categories.filter(c => !used.has(a.id + '/' + c.id))
      if (!unused.length) continue
      a.categories = a.categories.filter(c => !unused.includes(c))
      a.planned = [...unused.map(({title, question}) => ({title, question})), ...a.planned || []]
    }
  })
  await run(process.execPath, [join(copy, 'app/scripts/knowledge.js')], {timeout:300000})
  return copy
})
const withContract = (copy, id) => put(copy, file.contract(id), fixtures[id].contract)
// What the builder and the tester write.
function addEntry(copy, id, {checks = true} = {}) {
  const {contract, source, record, scene, checks:list} = fixtures[id]
  withContract(copy, id)
  edit(copy, 'knowledge/sources.json', rows => rows.push({id:source.id, publisher:source.publisher, url:contract.sources[0]}))
  put(copy, file.record(id), recordFor(id, source.id))
  put(copy, file.scene(id), scene)
  for (const to of contract.confusedWith) edit(copy, file.record(to), other => other.links.push({type:'confused-with', to:id, why:record.why}))
  if (checks) put(copy, file.checks(id), list)
}
const built = once(async () => { const copy = await clone(base()); addEntry(copy, PB); return copy })
const planned = once(async () => { const copy = await clone(base()); addEntry(copy, ACC); return copy })
const bothBuilt = once(async () => { const copy = await clone(built()); addEntry(copy, ACC); return copy })

// The judges. A brief makes a packet, and `record` stores the reply to it.
const replies = {
  newcomer:'Picture: a strip fills up while something uploads. I kept this zanzibar answer.',
  worker:'I added a strip that follows the real amount done. I kept this quokka answer.',
  reviewer:'PASS\nBoth answers hold every must. I kept this narwhal reason.'
}
const JUDGES = ['newcomer','worker','reviewer'], field = role => role === 'reviewer' ? 'review' : role
const home = join(osTemp, 'road-packets')
const keys = copy => walk(join(copy, 'tmp/packets')).filter(path => path.endsWith('.key.json'))
async function makePacket(copy, role, ...ids) {
  const before = new Set(keys(copy))
  const r = await ok(copy, 'brief', role, ...ids)
  const made = keys(copy).filter(path => !before.has(path))
  assert.equal(made.length, 1, `no one new key file in tmp/packets\n${shown(r)}`)
  const name = basename(made[0], '.key.json'), key = JSON.parse(readFileSync(made[0], 'utf8'))
  assert.equal(key.role, role, 'the role in the key')
  assert.deepEqual(key.items.map(item => item.id).sort(), [...ids].sort(), 'the IDs in the key')
  assert(key.items.every(item => typeof item.fingerprint === 'string' && item.fingerprint), 'no fingerprint in the key')
  return {name, key, role, r, folder:join(home, name), ids:key.items.map(item => item.id)}
}
const sections = texts => texts.map((body, i) => `Item ${i + 1}\n${body}`).join('\n\n')
const replyTo = packet => packet.ids.length === 1 ? replies[packet.role] : sections(packet.ids.map(() => replies[packet.role]))
let inputs = 0
// A packet made in one copy holds in a clone with the same entry, so its key goes there first.
function answer(copy, packet, content = replyTo(packet)) {
  const path = join(copy, 'tmp/in', `reply-${++inputs}.md`), key = `tmp/packets/${packet.name}.key.json`
  if (!has(copy, key)) put(copy, key, packet.key)
  put(copy, relative(copy, path), content + '\n')
  return road(copy, 'record', packet.name, path)
}
async function stored(copy, packet, content) {
  const r = await answer(copy, packet, content)
  assert.equal(r.code, 0, shown(r))
  return r
}
async function judge(copy, ...ids) {
  const made = {}
  for (const role of JUDGES) {
    made[role] = await makePacket(copy, role, ...ids)
    await stored(copy, made[role])
  }
  return made
}
// The part of a packet for one entry, for a copy where that entry has the same files. Pictures are slow to make.
const part = (packet, id) => ({name:packet.name, role:packet.role, ids:[id], key:{role:packet.role, items:packet.key.items.filter(item => item.id === id)}})
async function judgeFrom(copy, packets, id) { for (const role of JUDGES) await stored(copy, part(packets[role], id)) }
// Built, with the two answers, and with the packet of the reviewer still open.
const answered = once(async () => {
  const copy = await clone(built()), packets = {}
  for (const role of JUDGES) {
    packets[role] = await makePacket(copy, role, PB)
    if (role !== 'reviewer') await stored(copy, packets[role])
  }
  return {copy, packets}
})
const fromAnswered = async () => { const {copy, packets} = await answered(); return {copy:await clone(copy), packets} }
// Judged and not yet published.
const ready = once(async () => { const {copy, packets} = await fromAnswered(); await stored(copy, packets.reviewer); return copy })
// Two entries in one packet: first before any answer, then with the packet of the reviewer open.
const pair = once(async () => { const copy = await clone(bothBuilt()); return {copy, packet:await makePacket(copy, 'newcomer', PB, ACC)} })
const pairAnswered = once(async () => {
  const start = await pair(), copy = await clone(start.copy), worker = await (await stored(copy, start.packet), makePacket(copy, 'worker', PB, ACC))
  await stored(copy, worker)
  const packet = await makePacket(copy, 'reviewer', PB, ACC)
  return {copy, packet, packets:{newcomer:start.packet, worker, reviewer:packet}}
})
// The entry of the planned category, published.
const publishedPlanned = once(async () => {
  const copy = await clone(planned())
  await judgeFrom(copy, (await pairAnswered()).packets, ACC)
  await ok(copy, 'publish', ACC)
  return copy
})

const published = (copy, id) => json(copy, LIBRARY).flatMap(a => a.groups.flatMap(group => group.concepts.map(x => ({id:x.id, area:a.id, category:group.id}))))
  .find(x => x.id === id)

const tests = []
const test = (name, fn) => tests.push({name, fn})
// next, start and the order of the steps, from a contract to a published entry.
test('the road from a contract to a built and tested entry', async () => {
  const copy = await clone(base())
  const none = await npmRoad(copy, 'next')
  assert.equal(none.code, 0, shown(none))
  assert.match(none.out, /Nothing to do/, shown(none))
  const id = PB, {contract, source, record:data, scene, checks} = fixtures[id]
  withContract(copy, id)
  let r = await isAt(copy, id, 'start')
  assert(r.found[id].command.includes('start') && r.found[id].command.includes(id), r.found[id].command)
  assert.equal((await ok(copy, 'next')).out, r.out, 'next gives another answer the second time')

  const first = await npmRoad(copy, 'start', id)
  assert.equal(first.code, 0, shown(first))
  const started = json(copy, file.record(id))
  assert.equal(started.stage, 'candidate')
  for (const key of ['id','name','meaning']) assert.equal(started[key], contract[key], 'record ' + key)
  for (const key of ['area','category','place']) assert.equal(started.uses[0][key], contract[key], 'use ' + key)
  assert(has(copy, file.scene(id)), 'no scene to fill in')
  let before = state(copy)
  await ok(copy, 'start', id)
  assert.deepEqual(state(copy), before, 'a second start changed a file')
  await isAt(copy, id, 'build')

  const sources = json(copy, 'knowledge/sources.json').length
  const added = await npmRoad(copy, 'source', source.id, source.publisher, contract.sources[0])
  assert.equal(added.code, 0, shown(added))
  assert.equal(json(copy, 'knowledge/sources.json').length, sources + 1)
  assert.equal(json(copy, 'knowledge/sources.json').at(-1).publisher, source.publisher, 'npm split an argument with spaces')
  put(copy, file.record(id), recordFor(id, source.id))
  put(copy, file.scene(id), scene)
  for (const to of contract.confusedWith) edit(copy, file.record(to), other => other.links.push({type:'confused-with', to:id, why:data.why}))
  before = state(copy)
  await ok(copy, 'start', id)
  assert.deepEqual(state(copy), before, 'start overwrote the work of the builder')
  await isAt(copy, id, 'test')

  put(copy, file.checks(id), {...checks, finds:checks.finds.slice(0, 2)})
  await isAt(copy, id, 'test')
  put(copy, file.checks(id), {...checks, finds:[checks.finds[0], 'a panel slides in from the side of the screen', 'tiny text label appears when my mouse hovers over an icon']})
  await isAt(copy, id, 'build')
  put(copy, file.checks(id), checks)
  r = await isAt(copy, id, 'newcomer')
  assert(r.found[id].command.includes(id), r.found[id].command)
})

test('the judges come in order, and a failed review goes back to build', async () => {
  const copy = await clone(built())
  const id = PB
  const newcomer = await makePacket(copy, 'newcomer', id)
  await stored(copy, newcomer)
  const verdicts = json(copy, file.verdicts(id))
  assert.equal(verdicts.id, id)
  assert(typeof verdicts.newcomer === 'string' && verdicts.newcomer.includes('zanzibar'), 'the newcomer answer is not stored as text')
  assert(typeof verdicts.fingerprint === 'string' && verdicts.fingerprint, 'no fingerprint')
  await isAt(copy, id, 'worker')
  let before = state(copy)
  await answer(copy, newcomer)
  assert.deepEqual(state(copy), before, 'the same reply a second time changed a file')
  await stored(copy, await makePacket(copy, 'worker', id))
  await isAt(copy, id, 'review')

  const reviewer = await makePacket(copy, 'reviewer', id)
  before = state(copy)
  for (const content of ['It looks good to me.', 'FAIL', '']) {
    const r = await answer(copy, reviewer, content)
    assert.equal(r.code, 1, `a review "${content}" was taken\n${shown(r)}`)
  }
  const npm = await npmRoad(copy, 'record', reviewer.name, join(copy, 'tmp/in/absent.md'))
  assert(npm.code === 1 && npm.all.includes('absent.md'), shown(npm))
  // No reply.md in the folder yet.
  await refused(copy, ['record', reviewer.name], 'reply.md')
  assert.deepEqual(state(copy), before, 'a refused record changed a file')

  await stored(copy, reviewer, 'FAIL\nThe strip reads as a slider that wombat people drag.')
  assert.equal(json(copy, file.verdicts(id)).review.verdict, 'fail')
  let r = await isAt(copy, id, 'build')
  assert(r.out.includes('wombat'), 'next does not show the reason of the failed review\n' + r.out)
  await refused(copy, ['publish', id], id)
  assert.equal(json(copy, file.record(id)).stage, 'candidate')
  before = state(copy)
  await answer(copy, reviewer)
  assert.deepEqual(state(copy), before, 'a failed review was replaced although the entry did not change')

  // The builder repairs the scene. Every earlier verdict and packet is void.
  put(copy, file.scene(id), fixtures[id].scene.replace("'Task starts'", "'Upload starts'"))
  await isAt(copy, id, 'newcomer')
  before = state(copy)
  const stale = await answer(copy, newcomer)
  assert(stale.code === 1 && stale.all.includes(id), 'a packet from before the repair was taken\n' + shown(stale))
  assert.deepEqual(state(copy), before, 'a stale reply changed a file')
})

test('a repaired entry is judged again and published, and every command can run again', async () => {
  const {copy, packets} = await fromAnswered()
  const id = PB, {scene} = fixtures[id]
  await stored(copy, packets.reviewer, 'FAIL\nThe strip reads as a slider.')
  put(copy, file.scene(id), scene.replace("'Task starts'", "'Upload starts'"))
  await stored(copy, await makePacket(copy, 'newcomer', id))
  // No earlier verdict returns with the next answer.
  await isAt(copy, id, 'worker')
  await stored(copy, await makePacket(copy, 'worker', id))
  await isAt(copy, id, 'review')
  // One entry, with the heading.
  const reviewer = await makePacket(copy, 'reviewer', id)
  holds(reviewer.r, ['reply.md', reviewer.folder])
  put(reviewer.folder, 'reply.md', sections([replies.reviewer]) + '\n')
  await ok(copy, 'record', reviewer.name)
  const verdicts = json(copy, file.verdicts(id))
  assert.equal(verdicts.review.verdict, 'pass')
  assert(verdicts.review.why.includes('narwhal'), 'the reason of the review is not stored')
  assert(verdicts.worker.includes('quokka'))
  let r = await isAt(copy, id, 'publish')
  assert(r.found[id].command.includes('publish') && r.found[id].command.includes(id), r.found[id].command)

  // Steps come from the files alone.
  const other = await clone(copy)
  remove(other, file.verdicts(id))
  await isAt(other, id, 'newcomer')

  await ok(copy, 'publish', id)
  assert.equal(json(copy, file.record(id)).stage, 'published')
  assert.deepEqual(published(copy, id), {id, area, category:'feedback'})
  assert(json(copy, VECTORS).concepts[id], 'the knowledge build left the search vectors behind')
  r = await ok(copy, 'next')
  assert.match(r.out, /Nothing to do/, shown(r))
  assert(!r.out.includes(id), r.out)
  const before = state(copy)
  await ok(copy, 'publish', id)
  assert.deepEqual(state(copy), before, 'a second publish changed a file')
  // A published entry keeps its review.
  const late = await answer(copy, reviewer, 'FAIL\nToo late.')
  assert.equal(late.code, 1, shown(late))
  assert.deepEqual(state(copy), before, 'a published entry lost its review')
  await ok(copy, 'check', id)
  await ok(copy, 'start', id)
  assert.deepEqual(state(copy), before, 'start after publish changed a file')
})

// record with several entries.
const verdictOf = (copy, id) => has(copy, file.verdicts(id)) ? json(copy, file.verdicts(id)) : {}
test('record stores nothing from a reply with a section missing, empty or not expected', async () => {
  const start = await pair(), copy = await clone(start.copy), one = replies.newcomer
  const before = state(copy)
  for (const [what, content] of [['no heading', one], ['one section', sections([one])], ['an empty section', sections([one, ''])],
    ['an empty first section', sections(['', one])], ['a third section', sections([one, one, one])], ['nothing', '']]) {
    const r = await answer(copy, start.packet, content)
    assert.equal(r.code, 1, `a reply with ${what} was taken\n${shown(r)}`)
    assert.deepEqual(state(copy), before, `a reply with ${what} changed a file`)
  }
  await stored(copy, start.packet, sections(start.packet.ids.map(id => 'The answer for ' + id)))
  for (const id of [PB, ACC]) assert(verdictOf(copy, id).newcomer.includes('The answer for ' + id), 'the section went to another entry: ' + id)
  await refused(copy, ['record', 'no-such-packet'], 'no-such-packet')
})
test('record stores nothing from a review without PASS or FAIL, or a FAIL without a reason', async () => {
  const both = await pairAnswered(), copy = await clone(both.copy)
  const before = state(copy)
  for (const [what, second] of [['no verdict', 'It looks good.'], ['a FAIL without a reason', 'FAIL'], ['no section', null]]) {
    const r = await answer(copy, both.packet, sections([replies.reviewer, second].filter(part => part !== null)))
    assert.equal(r.code, 1, `a second review with ${what} was taken\n${shown(r)}`)
    assert.deepEqual(state(copy), before, `a second review with ${what} changed a file`)
  }
  await stored(copy, both.packet, sections([replies.reviewer, 'FAIL\nThe wombat reason.']))
  assert.equal(verdictOf(copy, both.packet.ids[0]).review.verdict, 'pass')
  assert.equal(verdictOf(copy, both.packet.ids[1]).review.verdict, 'fail')
})
for (const changed of [PB, ACC]) test(`record refuses the changed entry ${changed}, names it and stores the other`, async () => {
  const start = await pair(), copy = await clone(start.copy), other = changed === PB ? ACC : PB
  put(copy, file.scene(changed), fixtures[changed].scene.replace("'Done'", "'All done'"))
  const r = await answer(copy, start.packet)
  assert.equal(r.code, 1, shown(r))
  assert(r.all.includes(changed), 'the refused entry is not named\n' + shown(r))
  assert(verdictOf(copy, other).newcomer?.includes('zanzibar'), 'the other answer was not stored')
  assert(!verdictOf(copy, changed).newcomer, 'the answer for the changed entry was stored')
})
test('an answer cannot be replaced while the entry is the same', async () => {
  const {copy, packets} = await fromAnswered()
  const before = state(copy)
  for (const role of ['newcomer', 'worker']) {
    const r = await answer(copy, packets[role], 'Another walrus answer.')
    assert.equal(r.code, 1, shown(r))
    assert.deepEqual(state(copy), before, `the ${role} answer was replaced`)
  }
})

test('next lists one line for each unfinished contract', async () => {
  const copy = await clone(built())
  withContract(copy, ACC)
  const {found} = await steps(copy)
  assert.deepEqual(Object.keys(found).sort(), [ACC, PB])
  assert.equal(found[ACC].step, 'start')
  assert.equal(found[PB].step, 'newcomer')
})

test('start creates only what is missing', async () => {
  const copy = await clone(base())
  withContract(copy, PB)
  put(copy, file.scene(PB), '// kept by hand\n' + fixtures[PB].scene)
  await ok(copy, 'start', PB)
  assert(text(copy, file.scene(PB)).startsWith('// kept by hand'), 'start overwrote the scene')
  assert.equal(json(copy, file.record(PB)).id, PB)
})

test('a started entry does not break the check of another one', async () => {
  const copy = await clone(built())
  withContract(copy, ACC)
  await ok(copy, 'start', ACC)
  await ok(copy, 'check', PB)
})

test('start with a missing or broken contract fails and creates nothing', async () => {
  const copy = await clone(base())
  const before = state(copy)
  await refused(copy, ['start', PB], 'contracts/' + PB, PB + '.json')
  assert.deepEqual(state(copy), before)
  put(copy, file.contract(PB), '{"id": ')
  const broken = state(copy)
  await refused(copy, ['start', PB], 'contracts/' + PB + '.json')
  await refused(copy, ['start', PB], 'contracts/' + PB + '.json')
  assert.deepEqual(state(copy), broken)
  await contractStep(copy, [PB])
})
async function contractStep(copy, ids) {
  const {found, ...r} = await steps(copy)
  assert(!r.out.includes('Nothing to do'), shown(r))
  for (const id of ids) {
    assert.equal(found[id]?.step, 'contract', `next should say contract for ${id}\n${shown(r)}`)
    assert(found[id].command.includes(id), 'the line does not name the file\n' + shown(r))
  }
}
for (const [what, ids, change] of [
  ['an invalid contract', [PB], copy => edit(copy, file.contract(PB), c => delete c.shows)],
  ['two contracts with one name', [PB, ACC], copy => edit(copy, file.contract(ACC), c => c.name = fixtures[PB].contract.name)],
  ['two contracts with one place', [PB, ACC], copy => edit(copy, file.contract(ACC), c => Object.assign(c, {category:'feedback', place:fixtures[PB].contract.place}))]
]) test('next shows the step contract for ' + what, async () => {
  const copy = await clone(base())
  withContract(copy, PB)
  withContract(copy, ACC)
  change(copy)
  await contractStep(copy, ids)
})

test('commands that do not exist, or lack an argument, fail', async () => {
  const copy = await clone(built())
  const before = state(copy)
  for (const args of [['advance'], ['start'], ['check'], ['check', 'no-such-entry'], ['publish', 'no-such-entry'], ['look', 'no-such-entry'],
    ['record'], ['record', 'no-such-packet'], ['source', '--remove'], ['brief', 'judge', PB], ['brief', 'builder', 'no-such-entry']])
    await refused(copy, args)
  assert.deepEqual(state(copy), before)
})

// check: each case starts from a whole entry that passes, and breaks one thing.
test('check passes on a whole entry, twice, and changes nothing', async () => {
  const copy = await clone(built())
  const before = state(copy)
  await ok(copy, 'check', PB)
  await ok(copy, 'check', PB)
  assert.deepEqual(state(copy), before)
  remove(copy, file.checks(PB))
  await ok(copy, 'check', PB)
})

const passing = (name, change) => test('check accepts ' + name, async () => {
  const copy = await clone(built())
  change(copy)
  await ok(copy, 'check', PB)
})
const failing = (name, change, ...names) => test('check refuses ' + name, async () => {
  const copy = await clone(built())
  change(copy)
  const before = state(copy)
  const r = await refused(copy, ['check', PB], ...names)
  assert.deepEqual(state(copy), before, 'a failed check changed a file')
  hidesFinds(copy, r)
})
function hidesFinds(copy, ...results) {
  let finds = []
  try { finds = json(copy, file.checks(PB)).finds.filter(find => typeof find === 'string') } catch {}
  for (const r of results) for (const find of finds) assert(!r.all.toLowerCase().includes(find.toLowerCase()), `a description is printed: "${find}"\n${shown(r)}`)
}
const C = `contracts/${PB}.json`, R = `concepts/${PB}.json`, K = `checks/${PB}.json`, S = `${PB}.js`
const inContract = change => copy => edit(copy, file.contract(PB), change)
const inRecord = change => copy => edit(copy, file.record(PB), change)
const inChecks = change => copy => edit(copy, file.checks(PB), change)

for (const field of Object.keys(fixtures[PB].contract))
  failing('a contract without ' + field, inContract(c => delete c[field]), C)
for (const [name, change] of [
  ['with another field', c => c.owner = 'me'], ['with markup', c => c.shows = '<b>bold</b>'],
  ['with a number as text', c => c.moves = 5], ['with text as facts', c => c.facts = '500 ms'],
  ['with text as confusedWith', c => c.confusedWith = 'skeleton-screen'], ['without a source', c => c.sources = []],
  ['with an http source', c => c.sources = ['http://example.com/a']], ['with an unknown area', c => c.area = 'cooking'],
  ['with an unknown category', c => c.category = 'no-such-category'], ['whose ID is not the file name', c => c.id = 'progress-meter']
]) failing('a contract ' + name, inContract(change), C)
failing('a contract that is not JSON', copy => put(copy, file.contract(PB), '{"id": '), C)
failing('a missing contract', copy => remove(copy, file.contract(PB)), C)
passing('empty facts and confusedWith', inContract(c => { c.facts = []; c.confusedWith = [] }))

failing('a fact that the words to copy lack', inContract(c => c.facts.push('900 ms')), C, R)
for (const [key, value] of [['name', 'Progress meter'], ['place', 9], ['category', 'choices'], ['meaning', 'A strip that shows how far a task has come.']])
  failing(`a record whose ${key} is not that of the contract`, inContract(c => c[key] = value), C, R)
// The scene of the other area is missing too, so the message may name it.
failing('a record whose area is not that of the contract', inContract(c => { c.area = 'motion'; c.category = 'easing' }), C, R, S)
failing('a record whose ID is not that of the contract', inRecord(r => r.id = 'progress-meter'), R)

failing('a confusion without the link back', copy => edit(copy, file.record('skeleton-screen'), r => r.links = r.links.filter(link => link.to !== PB)), 'skeleton-screen')
failing('a confusion without the link from the entry', inRecord(r => r.links = []), R)
failing('a confusion linked as help', inRecord(r => r.links[0].type = 'helps'), R, 'skeleton-screen')
failing('a confusion without a reason', inRecord(r => delete r.links[0].why), PB)
failing('a confusedWith that has no link', inContract(c => c.confusedWith.push('tooltip')), C, R, 'tooltip')

for (const [name, change] of [
  ['without a source', r => r.sources = []], ['with an unknown source', r => r.sources[0].source = 'no-such-source'],
  ['without words', r => delete r.words], ['without a glance line', r => delete r.glance],
  ['with a long glance line', r => r.glance = 'x'.repeat(61)], ['with a slot without choices', r => r.words.text += ' Use {thing}.'],
  ['with one everyday phrase', r => r.everyday.length = 1], ['with markup', r => r.uses[0].detail = '<i>x</i>'],
  ['with a link to nothing', r => r.links.push({type:'helps', to:'no-such-concept', why:'A reason.'})],
]) failing('a record ' + name, inRecord(change), PB)
// The same phrase as an earlier entry: search gives that entry first.
failing('a record with a phrase that finds another entry', copy => edit(copy, file.record(PB), r =>
  r.everyday[0] = json(copy, file.record('skeleton-screen')).everyday[0]), PB)
failing('a record that is not JSON', copy => put(copy, file.record(PB), '{'), R)
failing('a missing record', copy => remove(copy, file.record(PB)), R, 'start')
failing('a missing scene', copy => remove(copy, file.scene(PB)), S, 'start')
failing('a scene that draws NaN', copy => put(copy, file.scene(PB), fixtures[PB].scene.replace('draw: view', 'draw: () => "<rect width=\\"NaN\\"/>"')), S)
failing('a scene with three frames', copy => put(copy, file.scene(PB), fixtures[PB].scene.replace(",[END,'Done']", '')), S)
failing('a scene that does not load', copy => put(copy, file.scene(PB), 'export default {'), S)

// The name and aliases may not be in what a person sees.
const inScene = (from, to) => copy => {
  assert(fixtures[PB].scene.includes(from))
  put(copy, file.scene(PB), fixtures[PB].scene.replace(from, to))
}
const drawing = words => inScene("+bar(56,168,200,10,GRAY)", `+'<text x="56" y="240">${words}</text>'+bar(56,168,200,10,GRAY)`)
failing('the name drawn and split by tags', drawing('Prog<tspan>ress</tspan> <tspan>bar</tspan>'), S)
failing('an alias drawn and split by tags', drawing('Progress <tspan>indi</tspan>cator'), S)
failing('the name drawn without spaces', drawing('Progressbar'), S)
failing('an alias drawn without spaces', drawing('Progressindicator'), S)
failing('the name without spaces in a frame caption', inScene("'It moves'", "'The progressbar'"), S)
failing('the name without spaces in the glance line', inRecord(r => r.glance = 'A progressbar fills.'), R)
failing('the name in a frame caption', inScene("'It moves'", "'The progress bar'"), S)
failing('an alias in a frame caption', inScene("'It moves'", "'Progress indicator'"), S)
failing('the name in the glance line', inRecord(r => r.glance = 'A progress bar fills.'), R)
failing('an alias in the glance line', inRecord(r => r.glance = 'A progress indicator fills.'), R)
passing('other drawn text split by tags', drawing('Up<tspan>load</tspan>ing'))

// finds: each must put the entry first for at least two of three, rounded up.
const own = [...fixtures[PB].checks.finds, 'a filling gauge for a long copy', 'percent complete strip while uploading', 'the download meter that creeps toward full']
const elsewhere = ['a panel slides in from the side of the screen', 'gray placeholder shapes shown while the page is still loading',
  'tiny text label appears when my mouse hovers over an icon', 'row of headings where clicking one swaps the content underneath']
for (const [right, wrong, passes] of [[2,1,true], [1,2,false], [3,1,true], [2,2,false], [3,2,false], [4,1,true], [4,2,true], [3,3,false]]) {
  const change = inChecks(k => k.finds = [...own.slice(0, right), ...elsewhere.slice(0, wrong)])
  const name = `${right} finds of ${right + wrong} that reach the entry`
  // The record is the file to fix. The step `build` for it is in the first test of the road.
  passes ? passing(name, change) : failing(name, change, R)
}
test('a failed finds prints no description from check, next, publish or the builder brief', async () => {
  const copy = await clone(built())
  inChecks(k => k.finds = [...own.slice(0, 2), ...elsewhere.slice(0, 2)])(copy)
  const checked = await refused(copy, ['check', PB], R)
  assert(/\b2\b/.test(checked.all) && checked.all.includes('drawer'), 'the message lacks how many failed or which entry came first\n' + shown(checked))
  const next = await isAt(copy, PB, 'build')
  const publish = await refused(copy, ['publish', PB])
  const brief = await road(copy, 'brief', 'builder', PB)
  hidesFinds(copy, checked, next, publish, brief)
})
for (const [name, change] of [
  ['two finds', k => k.finds.length = 2], ['seven finds', k => k.finds = [...own, 'loading line that grows until finished']],
  ['the name in a find', k => k.finds[0] = 'a progress bar while my files copy across'],
  ['an alias in a find', k => k.finds[0] = 'a progress indicator while my files copy across'],
  ['an everyday phrase of the record as a find', k => k.finds[0] = fixtures[PB].record.everyday[0]],
  ['a newcomer with nothing to state', k => k.newcomer.must = []], ['six things for the worker', k => k.worker.must = Array(6).fill('It fills.')],
  ['no newcomer', k => delete k.newcomer], ['no worker', k => delete k.worker], ['no mustNot list', k => delete k.worker.mustNot],
  ['another ID', k => k.id = 'toast']
]) failing('checks with ' + name, inChecks(change), K)
failing('checks that are not JSON', copy => put(copy, file.checks(PB), '{'), K)
passing('one and five musts and an empty mustNot', inChecks(k => { k.newcomer = {must:['It fills.'], mustNot:[]}; k.worker.must = Array.from({length:5}, (_, i) => 'Item ' + i) }))

// The reverse link of one unfinished entry sits in a published record. It must not stop the work on another.
test('two entries that are built at the same time do not block each other', async () => {
  const copy = await clone(ready())
  addEntry(copy, ACC)
  await ok(copy, 'check', PB)
  await ok(copy, 'check', ACC)
  await ok(copy, 'publish', PB)
  assert(published(copy, PB))
  await ok(copy, 'check', ACC)
})

test('check accepts a category that is only planned', async () => {
  const copy = await clone(planned())
  const before = state(copy)
  await ok(copy, 'check', ACC)
  assert.deepEqual(state(copy), before)
})

// publish.
test('publish puts an entry of a planned category into the library', async () => {
  const copy = await clone(publishedPlanned())
  assert.deepEqual(published(copy, ACC), {id:ACC, area, category:'layout'})
  // The one change that publish may make in areas.json is to move this category.
  const expected = json(await base(), 'knowledge/areas.json'), ui = expected.find(a => a.id === area)
  const now = json(copy, 'knowledge/areas.json')
  if (now.find(a => a.id === area).categories.some(c => c.id === 'layout')) {
    ui.planned = ui.planned.filter(c => c.title !== 'Layout')
    const moved = now.find(a => a.id === area).categories
    const at = moved.findIndex(c => c.id === 'layout')
    assert.equal(moved[at].title, 'Layout')
    ui.categories.splice(at, 0, moved[at])
  }
  assert.deepEqual(now, expected)
  await ok(copy, 'check', ACC)
  const r = await ok(copy, 'next')
  assert.match(r.out, /Nothing to do/, shown(r))
})

// A publish that was stopped after it changed the record.
async function repairs(copy) {
  await isAt(copy, PB, 'publish').catch(error => {
    error.message = `the library ${published(copy, PB) ? 'holds' : 'lacks'} the entry now. ${error.message}`
    throw error
  })
  await ok(copy, 'publish', PB)
  assert(published(copy, PB) && json(copy, VECTORS).concepts[PB], 'publish did not repair the generated files')
  const r = await ok(copy, 'next')
  assert.match(r.out, /Nothing to do/, shown(r))
}
// Processes that still carry the mark. What a command starts gets its environment, also in a process group
// of its own, and also after its parent was killed. `ps e` prints the environment after the command.
async function running(mark) {
  const list = await run('ps', ['axeww', '-o', 'command='], {encoding:'utf8'})
  return list.split('\n').filter(line => line.includes(mark)).length
}
async function quiet(mark) {
  const limit = Date.now() + 300000
  while (await running(mark)) {
    assert(Date.now() < limit, 'something of the killed command still runs after 300 s')
    await new Promise(done => setTimeout(done, 50))
  }
}
test('a publish that is killed after the record changed is repaired by the next one', async () => {
  // What a publish that nothing stops leaves: the record, the library, the vectors and every other file.
  const clean = await clone(ready())
  await ok(clean, 'publish', PB)
  const whole = state(clean)
  const differs = copy => { const now = state(copy); return Object.keys(whole).filter(path => now[path] !== whole[path]) }
  const copy = await clone(ready())
  const mark = `ROAD_TEST_KILL=${basename(copy)}-${process.pid}`, [name, value] = mark.split('=')
  // Its own process group, so that the kill reaches the build that it starts, if that build stays in the group.
  const child = spawn(process.execPath, ['scripts/road.js', 'publish', PB], {cwd:join(copy, 'app'), detached:true, stdio:'ignore', env:{...process.env, TMPDIR:osTemp + '/', [name]:value}})
  const ended = new Promise(done => child.on('exit', (code, signal) => done(signal)))
  const stage = () => { try { return json(copy, file.record(PB)).stage } catch {} }
  assert(await running(mark), 'ps does not show the mark, so the wait below would prove nothing')
  while (child.exitCode === null && stage() !== 'published') await new Promise(done => setTimeout(done, 2))
  try { process.kill(-child.pid, 'SIGKILL') } catch {}
  assert.equal(await ended, 'SIGKILL', 'publish ended before it could be stopped')
  await quiet(mark)
  assert.equal(stage(), 'published')
  // Either end is right. An entry that next no longer shows must be whole.
  const after = await steps(copy)
  if (after.found[PB]) assert.equal(after.found[PB].step, 'publish', shown(after))
  else {
    assert.deepEqual(differs(copy), [], 'half published, and next does not show it\n' + shown(after))
    assert.match(after.out, /Nothing to do/, shown(after))
  }
  await ok(copy, 'publish', PB)
  assert.deepEqual(differs(copy), [], 'the next publish did not leave everything published')
  const r = await ok(copy, 'next')
  assert.match(r.out, /Nothing to do/, shown(r))
})
test('a published entry with old search vectors is at the step publish', async () => {
  const copy = await clone(ready())
  const vectors = text(copy, VECTORS)
  await ok(copy, 'publish', PB)
  put(copy, VECTORS, vectors)
  await repairs(copy)
})

async function refusesToPublish(copy, ...names) {
  const library = text(copy, LIBRARY)
  const stage = () => has(copy, file.record(PB)) ? json(copy, file.record(PB)).stage : 'candidate'
  await refused(copy, ['publish', PB], ...names)
  assert.equal(stage(), 'candidate', 'a refused publish set the stage')
  assert.equal(text(copy, LIBRARY), library, 'a refused publish changed the library')
}
for (const [kind, names] of [['contract', [C]], ['record', [R, 'start']], ['scene', [S, 'start']], ['checks', [K]], ['verdicts', [PB]]])
  test(`publish refuses without the ${kind} file`, async () => {
    const copy = await clone(ready())
    remove(copy, file[kind](PB))
    await refusesToPublish(copy, ...names)
  })
for (const [kind, change] of [
  ['contract', copy => edit(copy, file.contract(PB), c => c.shows += ' It never goes back.')],
  ['record', copy => edit(copy, file.record(PB), r => r.uses[0].note += ' Keep it honest.')],
  ['scene', inScene("'Done'", "'All done'")],
  ['checks', inChecks(k => k.worker.mustNot.push('A made-up amount'))]
]) test(`publish refuses when the ${kind} file changed after the verdict`, async () => {
  const copy = await clone(ready())
  change(copy)
  await refusesToPublish(copy, PB)
  await isAt(copy, PB, 'newcomer')
})
test('verdicts stay when only the stage of the record or the text of the scene file changes', async () => {
  const copy = await clone(ready())
  edit(copy, file.record(PB), r => r.stage = 'reviewed')
  put(copy, file.scene(PB), fixtures[PB].scene + '// changed after the verdict\n')
  await isAt(copy, PB, 'publish')
  await ok(copy, 'publish', PB)
  assert.equal(json(copy, file.record(PB)).stage, 'published')
})
for (const [what, link] of [
  ['another type to a concept outside confusedWith', {type:'helps', to:'toast', why:'A toast can say that the task is done.'}],
  ['confused-with to a concept without a contract', {type:'confused-with', to:'tooltip', why:'Both are small.'}]
]) test('verdicts are void after a new link of ' + what, async () => {
  const copy = await clone(ready())
  edit(copy, file.record(PB), r => r.links.push(link))
  await isAt(copy, PB, 'newcomer')
  await refused(copy, ['publish', PB], PB)
})
for (const [type, stays] of [['confused-with', true], ['helps', false]])
  test(`a ${type} link back to a contract that names a published entry ${stays ? 'keeps' : 'voids'} its verdicts`, async () => {
    const copy = await clone(ready())
    await ok(copy, 'publish', PB)
    withContract(copy, ACC)
    edit(copy, file.contract(ACC), c => c.confusedWith.push(PB))
    edit(copy, file.record(PB), r => r.links.push({type, to:ACC, why:pairWhy}))
    if (!stays) return refused(copy, ['publish', PB], PB)
    // Done at once: no publish is needed for a link that the library leaves out.
    const r = await steps(copy)
    assert.deepEqual(Object.keys(r.found), [ACC], shown(r))
    await ok(copy, 'publish', PB)
  })
// A scene that draws with a helper of its folder. Only what it draws counts.
const helper = ({x = '56', color = '#dbe8f7', middle = '', label = '', rest = ''} = {}) =>
  `export const X=${x}\nexport const COLOR='${color}'\nexport const middle=t=>${middle ? `t>1000&&t<1400?'${middle}':''` : "''"}\nexport const LABEL='${label}'\n${rest}`
const HELPER = `app/src/scenes/${area}/_road-helper.js`
const helped = once(async () => {
  const copy = await clone(base())
  addEntry(copy, PB)
  put(copy, HELPER, helper())
  const scene = fixtures[PB].scene
    .replace("from './_shared.js'", "from './_shared.js'\nimport {X,COLOR,middle,LABEL} from './_road-helper.js'")
    .replace("stage('#dbe8f7')", `stage(COLOR)+'<rect x="'+X+'" y="240" width="8" height="8"/>'+middle(t)`)
    .replace(/label: (".*")/, 'label: $1+LABEL')
  put(copy, file.scene(PB), scene)
  await judge(copy, PB)
  return copy
})
for (const [what, change, step] of [
  ['an unused part', {rest:'export const unused=1\n'}, 'publish'],
  ['a number past the first decimal', {x:'56.001'}, 'publish'],
  ['a color', {color:'#f9e3c4'}, 'newcomer'],
  ['a moment between two frames', {middle:'<circle cx="9" cy="9" r="4"/>'}, 'newcomer'],
  ['the label', {label:' Again.'}, 'newcomer']
]) test(`a helper that changes ${what} leads to the step ${step}`, async () => {
  const copy = await clone(helped())
  put(copy, HELPER, helper(change))
  await isAt(copy, PB, step)
})

// Two new entries that name each other.
const pairWhy = 'An accordion opens a section. A progress bar fills as work is done.'
const twins = {[PB]:ACC, [ACC]:PB}
const nameEachOther = copy => {
  for (const [id, other] of Object.entries(twins)) if (has(copy, file.contract(id))) edit(copy, file.contract(id), c => c.confusedWith.push(other))
}
// The whole entry, with its link to the other one.
function addTwin(copy, id) {
  addEntry(copy, id)
  edit(copy, file.contract(id), c => c.confusedWith.push(twins[id]))
  edit(copy, file.record(id), r => r.links.push({type:'confused-with', to:twins[id], why:pairWhy}))
}
const linksOf = (copy, id) => json(copy, LIBRARY).flatMap(a => a.groups).flatMap(g => g.concepts).find(x => x.id === id)?.links?.map(link => link.to) ?? []

// Both twins built, and the packets of one brief for the two.
const twinsJudged = once(async () => {
  const copy = await clone(base())
  addTwin(copy, PB)
  addTwin(copy, ACC)
  const open = await clone(copy)
  return {open, packets:await judge(copy, PB, ACC)}
})

for (const [first, second] of [[PB, ACC], [ACC, PB]]) test(`two entries that name each other: ${first} starts, passes and is published first`, async () => {
  const copy = await clone(base())
  withContract(copy, PB)
  withContract(copy, ACC)
  nameEachOther(copy)
  await ok(copy, 'start', first)
  await ok(copy, 'start', second)
  // The second one is only started, so it has no link back yet.
  const later = text(copy, file.record(second))
  addTwin(copy, first)
  await ok(copy, 'check', first)
  await judge(copy, first)
  await ok(copy, 'publish', first)
  assert.equal(text(copy, file.record(second)), later)
  assert(published(copy, first))
  assert(!published(copy, second))
  assert(!linksOf(copy, first).includes(second), 'the library links to an entry that is not published')
  assert.deepEqual(Object.keys((await steps(copy)).found), [second])

  addTwin(copy, second)
  await ok(copy, 'check', second)
  await judgeFrom(copy, (await twinsJudged()).packets, second)
  await ok(copy, 'publish', second)
  assert(linksOf(copy, first).includes(second) && linksOf(copy, second).includes(first), 'the link is missing when both are published')
  const r = await ok(copy, 'next')
  assert.match(r.out, /Nothing to do/, shown(r))
  await ok(copy, 'publish', first)
})
test('two entries that name each other can both be built before either is published', async () => {
  const {open, packets} = await twinsJudged(), copy = await clone(open)
  await ok(copy, 'check', PB)
  await ok(copy, 'check', ACC)
  for (const role of JUDGES) await stored(copy, packets[role])
  await ok(copy, 'publish', ACC)
  await ok(copy, 'publish', PB)
  assert(linksOf(copy, PB).includes(ACC) && linksOf(copy, ACC).includes(PB))
})
failing('a contract that is named but does not name it back', copy => {
  withContract(copy, ACC)
  edit(copy, file.contract(PB), c => c.confusedWith.push(ACC))
  edit(copy, file.record(PB), r => r.links.push({type:'confused-with', to:ACC, why:pairWhy}))
}, C, `contracts/${ACC}.json`)
// Once the named entry is published, its contract stays as it is. The link back in its record is enough.
test('a published contract that is named need not name the new one back', async () => {
  const copy = await clone(publishedPlanned())
  addEntry(copy, PB)
  edit(copy, file.contract(PB), c => c.confusedWith.push(ACC))
  edit(copy, file.record(PB), r => r.links.push({type:'confused-with', to:ACC, why:pairWhy}))
  await refused(copy, ['check', PB], `concepts/${ACC}.json`)
  edit(copy, file.record(ACC), r => r.links.push({type:'confused-with', to:PB, why:pairWhy}))
  await ok(copy, 'check', PB)
  const r = await steps(copy)
  assert(!r.found[ACC], 'the published entry is not done\n' + shown(r))
})
failing('a confusedWith that is neither a concept nor a contract', inContract(c => c.confusedWith.push('no-such-thing')), C, R)

test('publish refuses a failed review, twice', async () => {
  const {copy, packets} = await fromAnswered()
  await stored(copy, packets.reviewer, 'FAIL\nThe worker let the fill move backward.')
  await refusesToPublish(copy, PB)
  await refusesToPublish(copy, PB)
})
test('publish refuses without any verdict', async () => refusesToPublish(await clone(built()), PB))
for (const missing of JUDGES) test(`publish refuses when the ${field(missing)} step was skipped`, async () => {
  const copy = await clone(built()), {packets} = await answered()
  // A command may refuse the later answer at once, or keep it. The skipped step stays open either way.
  for (const role of JUDGES.filter(role => role !== missing)) await answer(copy, packets[role])
  await isAt(copy, PB, field(missing))
  await refusesToPublish(copy, PB)
})

test('the builder brief shows the reason of a failed review, also after the contract was corrected', async () => {
  const {copy, packets} = await fromAnswered()
  await stored(copy, packets.reviewer, 'FAIL\nThe strip reads as a slider that wombat people drag.')
  holds(await ok(copy, 'brief', 'builder', PB), ['wombat'])
  edit(copy, file.contract(PB), c => c.shows += ' Nobody can drag it.')
  const r = await ok(copy, 'brief', 'builder', PB)
  holds(r, ['wombat', 'Nobody can drag it.'])
  lacks(r, fixtures[PB].checks.finds)
})

// An agent adds its source before its record cites it. Another entry must not wait for that.
test('a source that is added and not yet cited does not block another entry', async () => {
  const copy = await clone(built())
  await ok(copy, 'source', 'road-early', 'Road Press', 'https://example.com/road/early')
  await ok(copy, 'check', PB)
  await isAt(copy, PB, 'newcomer')
})

// The exact name of an entry wins over an everyday phrase of another entry that holds the name.
test('a search for an exact name puts that entry first', async () => {
  const copy = await clone(base())
  const names = {toast:'Toast', 'modal-dialog':'Modal dialog'}
  edit(copy, file.record('skeleton-screen'), r => r.everyday[0] = 'a toast shaped placeholder')
  edit(copy, file.record('tooltip'), r => r.everyday[0] = 'like a modal dialog but tiny')
  const load = path => import(pathToFileURL(join(copy, path)))
  await slot(() => new Promise((done, fail) => execFile(process.execPath, [join(copy, 'app/scripts/knowledge.js')], {timeout:300000},
    error => error ? fail(error) : done())))
  const [{search}, {matcher}, {embedder}] = await Promise.all(['app/src/shared/search.js', 'app/src/shared/meaning.js', 'app/scripts/model.js'].map(load))
  const match = matcher(json(copy, VECTORS), await embedder())
  const faults = []
  for (const [id, name] of Object.entries(names)) for (const query of [name, name.toLowerCase(), name.toUpperCase()]) {
    const words = search(query).concepts[0]?.id, both = (await match(query, search(query))).concepts[0]?.id
    if (words !== id) faults.push(`word search "${query}" gives ${words} first`)
    if (both !== id) faults.push(`combined search "${query}" gives ${both} first`)
  }
  assert.deepEqual(faults, [])
})

// source.
const rows = copy => json(copy, 'knowledge/sources.json')
test('source adds one source once and prints the ID of a known address', async () => {
  const copy = await clone(base())
  const before = rows(copy), url = 'https://example.com/road/one'
  await ok(copy, 'source', 'road-one', 'Road Press', url)
  assert.deepEqual(rows(copy), [...before, {id:'road-one', publisher:'Road Press', url}])
  const after = text(copy, 'knowledge/sources.json')
  for (const id of ['road-one', 'road-two']) {
    const r = await ok(copy, 'source', id, 'Road Press', url)
    assert(r.out.includes('road-one'), 'the ID to use is not printed\n' + shown(r))
  }
  const known = await ok(copy, 'source', 'road-three', 'Adobe', before[0].url)
  assert(known.out.includes(before[0].id), shown(known))
  assert.equal(text(copy, 'knowledge/sources.json'), after)
})
test('source refuses a taken ID, a bad address and bad text', async () => {
  const copy = await clone(base())
  const before = text(copy, 'knowledge/sources.json'), taken = rows(copy)[0].id
  for (const args of [[taken, 'Road Press', 'https://example.com/road/other'], ['road-http', 'Road Press', 'http://example.com/road'],
    ['road-markup', '<b>Press</b>', 'https://example.com/road/markup'], ['Road Upper', 'Road Press', 'https://example.com/road/upper'], ['road-short', 'Road Press']])
    await refused(copy, ['source', ...args])
  assert.equal(text(copy, 'knowledge/sources.json'), before)
})
test('source --remove takes out a source that no record cites', async () => {
  const copy = await clone(built())
  const before = text(copy, 'knowledge/sources.json')
  await ok(copy, 'source', 'road-gone', 'Road Press', 'https://example.com/road/gone')
  await ok(copy, 'source', '--remove', 'road-gone')
  assert.deepEqual(rows(copy), JSON.parse(before))
  const after = text(copy, 'knowledge/sources.json')
  await road(copy, 'source', '--remove', 'road-gone')
  await refused(copy, ['source', '--remove', fixtures[PB].source.id], fixtures[PB].source.id, PB)
  assert.equal(text(copy, 'knowledge/sources.json'), after)
})
test('source commands that run at the same time all survive', async () => {
  const copy = await clone(base())
  const before = rows(copy)
  // Not through the slots, which other tests may hold: these commands must start together.
  const add = async (id, url) => {
    const r = await direct(copy, 'source', id, 'Road Press', url)
    assert.equal(r.code, 0, shown(r))
  }
  const ids = []
  // A lost write needs two commands to read at once, so many rounds of many commands.
  for (const round of [1, 2, 3, 4]) {
    const batch = Array.from({length:16}, (_, i) => `road-${round}-${i}`)
    ids.push(...batch)
    await Promise.all(batch.map(id => add(id, 'https://example.com/road/' + id)))
  }
  const after = rows(copy)
  assert.deepEqual(after.slice(0, before.length), before, 'earlier sources changed')
  assert.deepEqual(after.slice(before.length).map(row => row.id).sort(), ids.sort())
  await Promise.all(['road-same-a', 'road-same-b', 'road-same-c'].map(id => add(id, 'https://example.com/road/same')))
  assert.equal(rows(copy).filter(row => row.url === 'https://example.com/road/same').length, 1, 'one address, several sources')
})

// brief for the roles that read text.
const holds = (r, words) => { for (const word of words) assert(r.out.includes(word), `the brief lacks "${word}"\n${r.out.slice(0, 1500)}`) }
const lacks = (r, words) => { for (const word of words) assert(!r.out.includes(word), `the brief holds "${word}"`) }
const pb = fixtures[PB]
test('brief builder holds the contract and not the checks', async () => {
  const copy = await clone(bothBuilt())
  const before = state(copy)
  const r = await ok(copy, 'brief', 'builder', PB)
  holds(r, [PB, pb.contract.meaning, pb.contract.shows, pb.contract.worker, pb.contract.sources[0]])
  lacks(r, pb.checks.finds)
  await ok(copy, 'brief', 'builder', PB)
  assert.deepEqual(state(copy), before, 'a brief changed a file')
})
test('brief tester holds the contract and never the record or the scene', async () => {
  const r = await ok(await clone(built()), 'brief', 'tester', PB)
  holds(r, [pb.contract.meaning, pb.contract.shows, 'finds', 'mustNot'])
  lacks(r, [pb.record.glance, pb.record.use.note, pb.record.use.detail, 'Show a progress bar (also called', 'then rests full', ...pb.record.everyday])
})
test('brief reviewer takes several IDs and holds everything for each', async () => {
  const both = await pairAnswered()
  const {r, folder} = both.packet
  const all = [r.out, ...walk(folder).filter(path => /\.(md|txt|json)$/.test(path)).map(path => readFileSync(path, 'utf8'))].join('\n')
  holds(r, ['reply.md', folder])
  for (const id of [PB, ACC]) {
    const {contract, record, checks} = fixtures[id]
    holds({out:all}, [contract.meaning, checks.finds[0], checks.newcomer.must[0], record.use.note, contract.sources[0]])
  }
  holds({out:all}, ['zanzibar', 'quokka'])
  assert(r.err.includes(both.packet.name) && r.err.includes('record'), 'stderr lacks the command to store the reply\n' + r.err)
})

test('brief reviewer says what needs no source, and what the newcomer check is about', async () => {
  const {r, folder} = (await pairAnswered()).packet
  const all = [r.out, ...walk(folder).filter(path => /\.(md|txt)$/.test(path)).map(path => readFileSync(path, 'utf8'))].join('\n').replace(/\s+/g, ' ')
  // One sentence about the words, with both ideas.
  assert(all.split(/(?<=[.!?]) /).some(line => /design choice/i.test(line) && /(without|no|not need)\b[^.]*\bsource/i.test(line)),
    'the brief does not say that the words may hold a design choice without a source')
  assert(/newcomer/i.test(all) && /\b(main|one|central) idea\b/i.test(all), 'the brief does not say that the newcomer check is about the main idea')
})

for (const role of ['builder', 'tester']) test(`brief ${role} refuses two IDs`, async () => {
  const copy = await clone(bothBuilt())
  const before = state(copy)
  await refused(copy, ['brief', role, PB, ACC])
  assert.deepEqual(state(copy), before, 'a refused brief changed a file')
})

// Blind packets.
const spellings = name => [name, name.replaceAll('-', ' '), name.replace(/[- ]/g, ''), name.replaceAll(' ', '-')]
const secrets = [PB, ACC].flatMap(id => {
  const {contract, record} = fixtures[id]
  return [id, contract.name, ...record.aliases].flatMap(spellings).concat(contract.meaning)
}).map(word => word.toLowerCase())
const copied = id => fixtures[id].record.words.text.replace(/\{([^{}]+)\}/g, (_, slot) => fixtures[id].record.words.choices[slot][0])
const without = (content, allowed) => allowed.reduce((left, words) => left.split(words).join(' '), content)
function assertBlind(content, where) {
  const low = content.toLowerCase()
  for (const secret of secrets) assert(!low.includes(secret), `${where} holds "${secret}"`)
}
async function packet(copy, role) {
  const r = await ok(copy, 'brief', role, PB, ACC)
  const found = r.out.match(new RegExp(home.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '/[A-Za-z0-9_-]+(\\.[A-Za-z0-9_-]+)*'))?.[0]
  assert(found, `the printed brief does not give the absolute path of a folder in ${home}\n${r.out}`)
  const name = found.slice(home.length + 1), folder = found, keyFile = join(copy, 'tmp/packets', name + '.key.json')
  assert(existsSync(folder), 'the folder of the brief does not exist: ' + folder)
  assert(existsSync(keyFile), 'no key file in the tmp/packets of the repository: ' + keyFile)
  assert(r.err.includes(name) && r.err.includes('record'), 'the command to store the reply is not on stderr\n' + r.err)
  assert(r.out.includes('reply.md'), 'the brief does not say where to save the reply')
  assert(!r.out.includes('.key.json'), 'the brief on stdout gives the place of the key')
  const data = JSON.parse(readFileSync(keyFile, 'utf8'))
  assert.equal(data.role, role, 'the role in the key')
  assert(data.items.every(item => typeof item.fingerprint === 'string' && item.fingerprint), 'no fingerprint in the key')
  // Item N is the entry with the number N.
  const key = data.items.map((item, i) => [i + 1, item.id])
  assert.deepEqual(key.map(([, id]) => id).sort(), [ACC, PB], 'the key does not map numbers to the two IDs')
  const files = walk(folder)
  assert(files.length, 'the packet is empty')
  // Only the words to copy may name the term, and only for the worker.
  const allowed = role === 'worker' ? [copied(PB), copied(ACC)] : []
  assertBlind(name, 'the folder name')
  assertBlind(without(r.out.split(folder).join(' '), allowed), 'stdout')
  // Neither the brief nor the packet leads back to the repository.
  const repository = [copy, basename(copy), 'concept-workspace', 'concept workspace']
  for (const [where, content] of [['stdout', without(r.out, allowed)], ...files.map(path => [relative(folder, path), without(readFileSync(path, 'utf8'), allowed)])])
    for (const words of repository) assert(!content.toLowerCase().includes(words.toLowerCase()), `${where} names the repository: ${words}`)
  for (const path of files) {
    assertBlind(relative(folder, path), 'a file name')
    const content = without(readFileSync(path, 'utf8'), allowed)
    assertBlind(content, relative(folder, path))
    for (const id of [PB, ACC]) {
      const {contract, record} = fixtures[id]
      for (const words of [record.use.detail, record.use.note, ...record.everyday, contract.shows, record.why, ...fixtures[id].checks.finds])
        assert(!content.includes(words), `${relative(folder, path)} holds other text of ${id}: ${words}`)
      if (role === 'newcomer') assert(!content.includes(record.words.text.slice(0, 60)), 'the newcomer gets the words to copy')
      if (role === 'worker') assert(!content.includes(record.glance), 'the worker gets the glance line')
    }
  }
  const whole = files.map(path => readFileSync(path, 'utf8')).join('\n') + r.out
  for (const id of [PB, ACC]) {
    const own = role === 'worker' ? copied(id) : fixtures[id].record.glance
    assert(whole.includes(own), `${role} gets no ${role === 'worker' ? 'copied words' : 'glance line'} for one entry`)
    // A text file that carries one number holds the text of the entry with that number.
    const number = key.find(pair => pair[1] === id)[0]
    for (const path of files.filter(path => /\.(txt|md)$/.test(path) && basename(path).match(/\d+/g)?.join() === String(number)))
      assert(readFileSync(path, 'utf8').includes(own), `${basename(path)} does not hold the text that the key names`)
  }
  if (role === 'newcomer') assert(files.filter(path => /\.(png|jpe?g|svg|webp)$/.test(path)).length >= 2, 'no picture for each entry')
  return {folder, keyFile}
}
for (const role of ['newcomer', 'worker']) test(`brief ${role} makes a blind packet, twice`, async () => {
  const copy = await clone(bothBuilt())
  const before = state(copy)
  const first = await packet(copy, role)
  const second = await packet(copy, role)
  assert(existsSync(first.keyFile) && existsSync(second.keyFile))
  assert.deepEqual(state(copy), before, 'a brief changed a file')
})

// look.
test('look makes one picture, twice, and follows the scene', async () => {
  const copy = await clone(built())
  const before = state(copy)
  const picture = () => ['tmp/look', 'app/tmp/look'].map(dir => join(copy, dir, PB + '.png')).find(existsSync)
  const read = () => {
    const path = picture()
    assert(path, `no tmp/look/${PB}.png`)
    const data = readFileSync(path)
    assert.equal(data.subarray(1, 4).toString(), 'PNG')
    assert(data.readUInt32BE(16) >= 375 && data.readUInt32BE(20) >= 375 && data.length > 10000, 'the sheet is too small')
    return data
  }
  await ok(copy, 'look', PB)
  const first = read()
  await ok(copy, 'look', PB)
  read()
  assert.deepEqual(state(copy), before, 'look changed a file')
  put(copy, file.scene(PB), fixtures[PB].scene.replace("stage('#dbe8f7')", "stage('#f9e3c4')"))
  rmSync(picture())
  await ok(copy, 'look', PB)
  assert(!read().equals(first), 'the picture does not show the changed scene')
})
test('look shows an entry of a planned category, and fails without a scene', async () => {
  const copy = await clone(planned())
  await ok(copy, 'look', ACC)
  remove(copy, file.scene(ACC))
  await refused(copy, ['look', ACC], ACC)
})

// scope. Git runs without blocking the other tests.
const git = async (copy, ...args) => (await run('git', ['-c', 'user.name=road', '-c', 'user.email=road@example.com', '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...args], {cwd:copy, encoding:'utf8'})).trim()
const repository = once(async () => {
  const copy = await clone(base())
  for (const folder of ['contracts', 'checks', 'verdicts']) put(copy, `knowledge/${folder}/kept.json`, '{}\n')
  await git(copy, 'init', '-q')
  // A clean-up in the background would move objects while the repository is cloned.
  await git(copy, 'config', 'gc.auto', '0')
  await git(copy, 'config', 'maintenance.auto', 'false')
  writeFileSync(join(copy, '.git/info/exclude'), 'app/node_modules\n')
  await git(copy, 'add', '-A')
  await git(copy, 'commit', '-q', '-m', 'base')
  return copy
})
async function scoped() {
  const copy = await clone(repository())
  return {copy, base:await git(copy, 'rev-parse', 'HEAD')}
}
const change = (copy, path) => put(copy, path, (has(copy, path) ? text(copy, path) : '') + '\n')
const commit = async copy => { await git(copy, 'add', '-A'); await git(copy, 'commit', '-q', '-m', 'work') }
const builderFiles = ['knowledge/concepts/zz-new.json', 'knowledge/concepts/toast.json', 'knowledge/sources.json',
  'app/src/scenes/ui-ux/zz-new.js', 'app/src/scenes/motion/bounce.js', LIBRARY, VECTORS]
const testerFiles = ['knowledge/checks/zz-new.json', 'knowledge/checks/kept.json', 'app/tests/zz-new.js', 'app/tests/copy.js']
const others = ['knowledge/contracts/zz-new.json', 'knowledge/contracts/kept.json', 'knowledge/areas.json', 'knowledge/verdicts/zz-new.json',
  'app/scripts/knowledge.js', 'app/src/main.js', 'app/src/scenes/kit.js', 'app/src/scenes/registry.js', 'specs/015-road.md', 'zz-new/deep/file.txt']
const writable = {builder:builderFiles, tester:testerFiles, newcomer:[], worker:[], reviewer:[]}

for (const [role, allowed] of Object.entries(writable)) test(`scope ${role} accepts its own files, new, changed, staged and committed`, async () => {
  const {copy, base} = await scoped()
  await ok(copy, 'scope', role, base)
  put(copy, 'tmp/notes.txt', 'ignored by Git\n')
  await ok(copy, 'scope', role, base)
  if (!allowed.length) return
  for (const path of allowed) change(copy, path)
  await ok(copy, 'scope', role, base)
  await git(copy, 'add', '-A')
  await ok(copy, 'scope', role, base)
  await commit(copy)
  await ok(copy, 'scope', role, base)
  await ok(copy, 'scope', role, base)
})
const forbidden = {
  builder:[...testerFiles, ...others],
  tester:[...builderFiles, ...others],
  newcomer:['knowledge/concepts/zz-new.json', 'knowledge/checks/zz-new.json'],
  worker:['app/src/main.js', 'knowledge/sources.json'],
  reviewer:['knowledge/verdicts/zz-new.json', 'app/tests/zz-new.js']
}
// One repository for each role. After each path it goes back to the base, so that only that path is at fault.
for (const [role, paths] of Object.entries(forbidden)) test(`scope ${role} refuses each file that it may not write`, async () => {
  const {copy, base} = await scoped()
  for (const [i, path] of paths.entries()) {
    // The states take turns over the paths.
    const how = ['uncommitted', 'committed', 'staged'][i % 3]
    const changed = [...writable[role].slice(0, 1), path]
    const kept = changed.map(name => [name, has(copy, name) ? text(copy, name) : null])
    for (const name of changed) change(copy, name)
    if (how === 'staged') await git(copy, 'add', '-A')
    if (how === 'committed') await commit(copy)
    const r = await refused(copy, ['scope', role, base], path)
    assert(r.all.includes(path), `${how}: the message does not name ${path}\n${shown(r)}`)
    if (how === 'uncommitted') for (const [name, content] of kept) content === null ? remove(copy, name) : put(copy, name, content)
    else {
      await git(copy, 'reset', '-q', '--hard', base)
      await git(copy, 'clean', '-qfd', '-e', 'app/node_modules')
    }
    assert.equal(await git(copy, 'status', '--porcelain'), '', 'the test did not go back to the base')
  }
})
test('scope sees deleted and renamed files, and a change that was committed and then undone on disk', async () => {
  let {copy, base} = await scoped()
  remove(copy, 'app/src/main.js')
  await refused(copy, ['scope', 'builder', base], 'app/src/main.js')
  await commit(copy)
  await refused(copy, ['scope', 'builder', base], 'app/src/main.js')
  ;({copy, base} = await scoped())
  await git(copy, 'mv', 'knowledge/checks/kept.json', 'knowledge/concepts/moved.json')
  await refused(copy, ['scope', 'builder', base], 'knowledge/checks/kept.json')
})
test('scope counts changes since the base only', async () => {
  const {copy} = await scoped()
  change(copy, 'app/src/main.js')
  await commit(copy)
  await ok(copy, 'scope', 'builder', await git(copy, 'rev-parse', 'HEAD'))
  await refused(copy, ['scope', 'builder', 'no-such-revision'], 'no-such-revision')
  await refused(copy, ['scope', 'judge', 'HEAD'])
  await refused(copy, ['scope', 'builder'])
})
test('scope of the contract author', async () => {
  const {copy, base} = await scoped()
  // The specification gives no name for this role.
  let role
  for (const name of ['contract', 'author', 'contract-author']) if ((await road(copy, 'scope', name, base)).code === 0) { role = name; break }
  if (!role) return console.log('Not tested: no name for the contract author is accepted by scope')
  change(copy, 'knowledge/contracts/zz-new.json')
  change(copy, 'knowledge/areas.json')
  await ok(copy, 'scope', role, base)
  change(copy, 'knowledge/concepts/toast.json')
  await refused(copy, ['scope', role, base], 'knowledge/concepts/toast.json')
})

// Unreviewed work: a published entry whose present files have no passed review must not ride into the
// library with the publish of another entry. The accordion is published, the progress bar is judged.
const NOTE = ' Keep the headings short.'
const changeNote = copy => edit(copy, file.record(ACC), r => r.uses[0].note += NOTE)
const twoReviewed = once(async () => {
  const copy = await clone(publishedPlanned())
  addEntry(copy, PB)
  await judgeFrom(copy, (await answered()).packets, PB)
  return copy
})
// The refusal names the other entry, its record file and the command of its next step, and writes nothing.
async function refusesForTheOther(copy, step, mine = PB, other = ACC) {
  await isAt(copy, mine, 'publish')
  const {found} = await isAt(copy, other, step)
  const command = found[other].command.replace(/\s+#.*$/, '').trim()
  const before = state(copy)
  const r = await refused(copy, ['publish', mine])
  for (const words of [other, `concepts/${other}.json`, command]) assert(r.all.includes(words), `the refusal lacks "${words}"\n${shown(r)}`)
  assert.deepEqual(state(copy), before, 'a refused publish changed a file')
}
const changedNote = once(async () => { const copy = await clone(twoReviewed()); changeNote(copy); return copy })
test('unreviewed: publish refuses while a published entry has a changed record', async () => {
  const copy = await clone(changedNote())
  await refusesForTheOther(copy, 'newcomer')
  // The other commands still work, so that the entry can be repaired.
  await ok(copy, 'check', ACC)
  await ok(copy, 'check', PB)
})
const judgedAgain = once(async () => { const copy = await clone(changedNote()); await judge(copy, ACC); return copy })
for (const [first, second] of [[PB, ACC], [ACC, PB]]) test(`unreviewed: after the new review both publish, ${first} first`, async () => {
  const copy = await clone(judgedAgain())
  await ok(copy, 'publish', first)
  await ok(copy, 'publish', second)
  assert(published(copy, PB) && published(copy, ACC))
  assert(text(copy, LIBRARY).includes(NOTE.trim()), 'the library lacks the reviewed change')
  const r = await ok(copy, 'next')
  assert.match(r.out, /Nothing to do/, shown(r))
})
test('unreviewed: publish refuses while a published entry has a changed scene', async () => {
  const copy = await clone(twoReviewed())
  put(copy, file.scene(ACC), fixtures[ACC].scene.replace("'Done'", "'All done'"))
  await refusesForTheOther(copy, 'newcomer')
})
// The draft gets its failed review while it is a candidate, then someone sets its stage by hand.
async function publishedByHand(copy, id) {
  const {packets} = await (id === PB ? answered() : pairAnswered())
  await stored(copy, part(packets.newcomer, id))
  await stored(copy, part(packets.worker, id))
  await stored(copy, part(packets.reviewer, id), 'FAIL\nThe picture reads as something else.')
  edit(copy, file.record(id), r => r.stage = 'published')
}
// The draft of the accordion is also in a category that is only planned.
for (const [mine, draft] of [[ACC, PB], [PB, ACC]]) test(`unreviewed: a draft ${draft} with a failed review, set to published by hand, does not reach the library`, async () => {
  let copy
  if (mine === PB) copy = await clone(ready())
  else {
    copy = await clone(planned())
    await judgeFrom(copy, (await pairAnswered()).packets, ACC)
  }
  addEntry(copy, draft)
  await publishedByHand(copy, draft)
  await refusesForTheOther(copy, 'build', mine, draft)
  assert(!published(copy, draft), 'the draft is in the library')
})

// An uncited source is only a warning for the road and for the knowledge build.
const UNCITED = 'road-uncited'
const addUncited = copy => ok(copy, 'source', UNCITED, 'Road Press', 'https://example.com/road/uncited')
const node = (copy, script) => slot(() => new Promise(done => execFile(process.execPath, [script],
  {cwd:join(copy, 'app'), timeout:600000, maxBuffer:64 << 20, env:{...process.env, TMPDIR:osTemp + '/', FORCE_COLOR:'0', NO_COLOR:'1'}},
  (error, out, err) => done({code:error ? error.code ?? 1 : 0, out, err, all:out + err, args:script}))))
const passes = async (copy, script) => { const r = await node(copy, script); assert.equal(r.code, 0, shown(r)); return r }
test('uncited source: nothing to do, and the build, check and publish work', async () => {
  const copy = await clone(publishedPlanned())
  await addUncited(copy)
  const r = await ok(copy, 'next')
  assert.match(r.out, /Nothing to do/, shown(r))
  await passes(copy, 'scripts/knowledge.js')
  await ok(copy, 'check', ACC)
  await ok(copy, 'publish', ACC)
  const other = await clone(ready())
  await addUncited(other)
  await isAt(other, PB, 'publish')
  await ok(other, 'publish', PB)
  assert(published(other, PB))
})

// check:catalog. Each case first brings the generated files up to date, so that only the named fault is left.
async function catalogRefuses(copy, ...names) {
  await passes(copy, 'scripts/knowledge.js')
  const r = await node(copy, 'tests/catalog.js')
  assert.notEqual(r.code, 0, 'the catalog check passed\n' + shown(r))
  for (const words of names) assert(r.all.includes(words), `the catalog check does not say "${words}"\n${shown(r)}`)
}
test('catalog check passes when every published entry is reviewed', async () => {
  await passes(await clone(publishedPlanned()), 'tests/catalog.js')
})
test('catalog check fails for an unreviewed entry and names it', async () => {
  const copy = await clone(publishedPlanned())
  changeNote(copy)
  await catalogRefuses(copy, ACC)
})
for (const [what, change] of [
  ['verdicts', copy => remove(copy, file.verdicts(ACC))],
  ['checks', copy => remove(copy, file.checks(ACC))],
  ['passed review', copy => edit(copy, file.verdicts(ACC), v => v.review.verdict = 'fail')]
]) test(`catalog check fails for a published entry without ${what}`, async () => {
  const copy = await clone(publishedPlanned())
  change(copy)
  await catalogRefuses(copy, ACC)
})
test('catalog check fails for an uncited source and names the command that removes it', async () => {
  const copy = await clone(publishedPlanned())
  await addUncited(copy)
  await catalogRefuses(copy, UNCITED, 'source --remove ' + UNCITED)
})

test('brief reviewer tells the reviewer not to quote or describe the checks', async () => {
  const {r, folder} = (await pairAnswered()).packet
  const all = [r.out, ...walk(folder).filter(path => /\.(md|txt)$/.test(path)).map(path => readFileSync(path, 'utf8'))].join('\n').replace(/\s+/g, ' ')
  assert(all.split(/(?<=[.!?]) /).some(line => /\b(not|never)\b/i.test(line) && /quot/i.test(line) && /describ/i.test(line) && /\bchecks?\b/i.test(line)),
    'no sentence of the brief says it')
})

// next with many entries. It is timed, so it runs after all other tests.
// Each entry has all its files and a word of its own, so that next has the whole work of each step to do.
const made = 'quazin blemar torvik ulpane fendrel grimsow haldock ivrenne jorvass kelmund lorvique mundrel nispero oxwin pradel quennet rustav sorvane tilbrook umbrel vantor wexley yarrow zelkova'.split(' ')
const last = {name:'next handles 24 unfinished entries in under a minute', fn:async () => {
  const copy = await clone(base())
  const {contract, record:data, scene, checks} = fixtures[PB]
  made.forEach((word, i) => {
    const id = word + '-bar', name = word[0].toUpperCase() + word.slice(1) + ' bar', url = 'https://example.com/road-fixture/' + id
    put(copy, file.contract(id), {...contract, id, name, place:4 + i, confusedWith:[], meaning:`A ${word} strip that fills to show how much of a ${word} job is done.`, sources:[url]})
    edit(copy, 'knowledge/sources.json', list => list.push({id:'road-' + word, publisher:'Road Fixture Press', url}))
    put(copy, file.record(id), {...recordFor(PB, 'road-' + word), id, name, aliases:[], glance:`A ${word} strip fills as work is done.`,
      meaning:`A ${word} strip that fills to show how much of a ${word} job is done.`,
      everyday:[`the ${word} strip that fills`, `a ${word} gauge for loading`],
      words:{text:`Show a ${word} strip that updates every 500 ms while a file uploads. ${data.glance}`}, links:[],
      uses:[{area, category:'feedback', place:4 + i, detail:data.use.detail, note:data.use.note}]})
    put(copy, file.scene(id), scene)
    put(copy, file.checks(id), {...checks, id, finds:[`${word} filling strip`, `${word} loading gauge`, `${word} upload meter`]})
  })
  const begun = Date.now()
  const {found, ...r} = await steps(copy)
  const took = (Date.now() - begun) / 1000
  assert.deepEqual(Object.keys(found).sort(), made.map(word => word + '-bar').sort(), shown(r))
  for (const [id, {step}] of Object.entries(found)) assert.equal(step, 'newcomer', `${id}\n${shown(r)}`)
  assert(took < 60, `next took ${Math.round(took)} s for 24 entries`)
}}

const only = process.argv[2]
const started = Date.now()
const failures = []
const wanted = ({name}) => !only || name.includes(only)
const attempt = async ({name, fn}) => {
  try { await fn() }
  catch (error) {
    failures.push(`${name}\n  ${String(error.message).split('\n').slice(0, 8).join('\n  ')}`)
    console.log('FAIL', name)
  }
}
try {
  await Promise.all(tests.filter(wanted).map(attempt))
  if (wanted(last)) await attempt(last)
} finally {
  rmSync(work, {recursive:true, force:true})
  rmSync(pristine, {recursive:true, force:true})
}
const seconds = Math.round((Date.now() - started) / 1000)
const ran = [...tests, last].filter(wanted).length
if (failures.length) {
  console.log(`\n${failures.length} of ${ran} road tests failed in ${seconds} s\n\n` + failures.join('\n\n'))
  process.exitCode = 1
} else console.log(`All ${ran} road tests passed in ${seconds} s`)
