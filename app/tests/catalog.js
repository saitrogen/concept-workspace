import assert from 'node:assert/strict'
import {cpSync,existsSync,readFileSync,readdirSync,renameSync,rmSync,symlinkSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {copyProject} from './copy.js'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {build,searchTexts,fingerprint,libraryFile,vectorsFile} from '../scripts/knowledge.js'
import {embedder} from '../scripts/model.js'
import {matcher} from '../src/shared/meaning.js'
import {domains,groups,byId,savedIds} from '../src/shared/library.js'
import {panels,studies,symbols} from '../src/shared/presentation.js'
import {search} from '../src/shared/search.js'
import {options,slot} from '../src/features/composer/options.js'

import {diagrams} from '../src/features/explorer/diagrams.js'
import {uiColor} from '../src/features/explorer/ui-color.js'
import {scenes} from '../src/scenes/registry.js'
import {checkMovingContract} from './scenes.js'
import {checkExpected,originalAreas} from './expected.js'
import {audit} from '../scripts/road.js'

const areas = JSON.parse(readFileSync(new URL('../../knowledge/areas.json', import.meta.url)))
// Areas and categories may be added. The earlier ones must stay, in their order.
assert.deepEqual(originalAreas.filter(id => areas.some(area => area.id === id)), originalAreas, 'An area is gone')
assert.deepEqual(areas.map(area => area.id).filter(id => originalAreas.includes(id)), originalAreas, 'The areas changed order')
assert.deepEqual(domains.map(domain => domain.id), areas.map(area => area.id))
assert.equal(new Set(areas.map(area => area.id)).size, areas.length, 'Duplicate area ID')
assert(!areas.some(area => area.id === 'saved'), '"saved" is a reserved address')
assert.deepEqual(groups, domains.flatMap(domain => domain.groups))
const area = id => domains.find(domain => domain.id === id)
// No published entry without a passed review of its present files, and no uncited source (specification 015).
const {problems} = await audit()
assert(!problems.length, 'Entries on the road\n' + problems.join('\n'))
// Every entry of legacy-entries.json and of a published contract is there, in its area, and nothing else is.
checkExpected(domains)
const listed = (list, wanted, id = x => x.id) => list.filter(x => wanted.includes(id(x)))
// Specification 014: areas, categories and questions of the new areas.
const questions = [['easing','transitions','character','scroll'],['camera-moves','lens'],['deciding','attention','motivation','tricks','thinking-traps']]
assert.deepEqual(['motion','film','behavior'].map((id,i) => listed(area(id).groups, questions[i]).map(group => [group.id, group.question])), [
  [['easing','How does it start and stop?'],['transitions','How does one thing become another?'],['character','What makes it feel alive?'],['scroll','What moves while you scroll?']],
  [['camera-moves','How does the camera move?'],['lens','What does the lens do?']],
  [['deciding','What tips a choice?'],['attention','What do people notice?'],['motivation','What keeps people going?'],['tricks','What pushes people unfairly?'],['thinking-traps','What leads to a wrong conclusion?']]])
// Specification 011: fixed IDs, categories, questions and order.
const ui = JSON.parse(JSON.stringify(area('ui-ux')))
const screenParts = [
  ['overlays','What opens on top of the page?',['modal-dialog','drawer','popover','tooltip']],
  ['navigation','How do people move between places?',['tabs','breadcrumbs','pagination']],
  ['choices','How do people pick from options?',['switch','combobox']],
  ['feedback','How does the screen show what just happened?',['toast','skeleton-screen','inline-validation']]]
const uiOrder = [...screenParts.map(([id]) => id), 'accessible-color']
assert.deepEqual(listed(ui.groups, uiOrder).map(group => group.id), uiOrder)
assert.deepEqual(screenParts.map(([id,,ids]) => {
  const group = ui.groups.find(group => group.id === id)
  return [group.id, group.question, listed(group.concepts, ids).map(x => x.id)]
}), screenParts)
assert.deepEqual(listed(ui.groups.find(group => group.id === 'accessible-color').concepts, ['text-contrast','use-of-color']).map(x => x.id),
  ['text-contrast','use-of-color'])
// A planned category becomes a category when it gets its first entry, so it may be in either list.
const uiRecord = areas.find(area => area.id === 'ui-ux')
for (const [title,question] of [['Layout'],['Actions','What do people press to make something happen?'],['Entry','Where do people type or set a value?']]) {
  const found = uiRecord.planned.find(entry => entry.title === title) || uiRecord.categories.find(category => category.id === title.toLowerCase())
  assert(found, title+' is neither a planned category nor a category of UI/UX')
  if (question) assert.equal(found.question, question, title)
}
export const parts = screenParts.flatMap(([,,ids]) => ids)
const concepts = groups.flatMap(group => group.concepts)
assert.equal(new Set(concepts.map(x => x.id)).size, concepts.length, 'A concept appears twice')
const slug = /^[a-z0-9]+(-[a-z0-9]+)*$/
const plain = value => typeof value === 'string' && value.trim() && !/[<>]/.test(value)
assert.equal(byId.size, concepts.length, 'Duplicate concept ID')
assert.equal(new Set(groups.map(group => group.id)).size, groups.length)
for (const area of areas) {
  assert(slug.test(area.id) && plain(area.title) && plain(area.lead) && Array.isArray(area.planned), area.id)
  for (const {title,question} of area.planned) assert(plain(title) && plain(question), area.id+' planned entry')
  if (!domains.find(domain => domain.id === area.id).groups.length) assert(area.planned.length, area.id)
}
for (const {id,question} of groups) assert(plain(question) && question.trim().endsWith('?'), id+' needs a question')
for (const {id,everyday} of concepts) {
  assert(Array.isArray(everyday) && everyday.length >= 2 && everyday.length <= 5 && everyday.every(plain), id+' everyday phrases')
}
assert.equal(slot.size,14)
assert.equal(studies.size,3)
assert.deepEqual([...savedIds([0,13,0,99,null,'relative-size'])],['close-up','low-poly-3d','relative-size'])
for (const {id,title,concepts,comparison} of groups) {
  assert(slug.test(id) && id !== 'all' && plain(title) && concepts.length, id)
  // Comparisons show only the members that keep the same scene, so at least two need sheet artwork.
  if (comparison) assert(plain(comparison) && concepts.filter(x => panels.has(x.id)).length > 1, id)
}
for (const {group,choices} of options) {
  const members = groups.find(g => g.id === group).concepts
  for (const id of Object.keys(choices)) assert(members.some(x => x.id === id && plain(x.phrase)))
}
for (const id of [...panels.keys(), ...studies.keys(), ...diagrams.keys()]) assert(byId.has(id), id)
// The 23 concepts from before the new records, taken from revision 4ccabc1. Every field they had must be unchanged.
const older = JSON.parse(readFileSync(new URL('older-concepts.json', import.meta.url)))
const olderIds = new Set()
// Faults that must not hide the checks after them. They fail the run at the end.
const late = []
// Fields rewritten on purpose with specification 014, because the old text described a removed demo or picture.
// Every other field must still be as it was.
const rewritten = {
  "text-contrast": {
    "detail": "WCAG 2.2 sets a minimum ratio of 4.5:1 for ordinary text and images of text at Level AA. For large text the minimum is 3:1."
  },
  "use-of-color": {
    "detail": "Status dots, charts and form errors often rely on red and green alone. WCAG 2.2 requires a visual cue beyond color at Level A."
  },
  "headroom": {
    "detail": "Watch the space above the hair while the face stays the same size. The same person can look different with a little headroom and with a lot."
  },
  "speaking-room": {
    "detail": "The person looks to the right, so check the gap from the face to the right edge. Open space there gives the look somewhere to go.",
    "attributes": {
      "measure": "Space in front of the face",
      "fixed": "Headroom, scale and facing direction"
    }
  },
  "negative-space": {
    "detail": "Take away the clutter and look at the open shape that is left. Less detail around a small subject can give it more emphasis.",
    "attributes": {
      "cue": "Shapes left around the subject",
      "change": "Clutter around the boat"
    }
  },
  "leading-lines": {
    "detail": "Follow the edges of the road from the bottom of the frame. They end at the house, so the eye can end there too.",
    "attributes": {
      "cue": "Direction of the road and fence",
      "fixed": "House, horizon and start of the road"
    }
  },
  "relative-size": {
    "detail": "When several objects are known or assumed to be the same size, the smaller ones in the frame may appear farther away."
  }
}
// Specification 009 reorganized some categories after that revision, so concepts are matched by area and ID.
for (const [areaId,list] of Object.entries(older)) {
  const now = domains.find(domain => domain.id === areaId).groups.flatMap(group => group.concepts)
  for (const old of list.flatMap(group => group.concepts)) {
    olderIds.add(old.id)
    const concept = now.find(x => x.id === old.id)
    assert(concept, old.id+' left '+areaId)
    for (const [key,value] of Object.entries(old)) assert.deepEqual(concept[key], rewritten[old.id]?.[key] ?? value, old.id+' changed: '+key)
  }
}
assert.equal(olderIds.size, 23)
// Links (specification 010, knowledge/AGENTS.md): related marks an older link, the other types need a reason.
for (const {id,name,related,links=[],attributes,sources,short,detail,note} of concepts) {
  assert.match(id,slug)
  assert([name,short,detail,note].every(plain),id)
  const targets = [...related, ...links.map(link => link.to)]
  assert(new Set(targets).size === targets.length && targets.every(target => target !== id && byId.has(target)),id+' links')
  for (const {type,why} of links) assert(['confused-with','helps'].includes(type) && plain(why), id+' typed link')
  if (olderIds.has(id)) assert(related.length, id+' lost its related links')
  else if (related.length) late.push(id+' is new and must not add unreviewed related links')
  const stills = [panels,studies,diagrams].filter(map => map.has(id)).length
  assert(stills <= 1 && (stills || scenes.has(id)),id+' needs one picture')
  if (panels.has(id)) {
    const {sheet,panel} = panels.get(id)
    assert(panel < 4 && existsSync('public/images/'+sheet+'.png'))
    continue
  }
  // Screen parts, colour criteria and studio studies keep their facts. The specification asks for none on new entries.
  if (studies.has(id) || diagrams.has(id)) assert(Object.keys(attributes || {}).length, id+' lost its attributes')
  assert(Object.entries(attributes || {}).flat().every(plain),id)
  assert(sources?.length,id+' needs a source')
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
await checkMovingContract(domains)

// Specification 011: every confusion goes both ways with a reason, including at least these pairs.
const confused = (from,to) => (byId.get(from).links||[]).some(link => link.type === 'confused-with' && link.to === to && plain(link.why))
for (const [a,b] of [['modal-dialog','drawer'],['popover','tooltip'],['modal-dialog','popover'],['toast','inline-validation'],['tabs','breadcrumbs']])
  assert(confused(a,b) && confused(b,a), a+' and '+b+' need confused-with links in both directions')
for (const {id,links=[]} of concepts) for (const {type,to} of links)
  if (type === 'confused-with') assert(confused(to,id), to+' needs a confused-with link back to '+id)
// Two different labeled states for each new part.
for (const id of parts) {
  const [one,two] = diagrams.get(id) || []
  assert(one && two && one.svg !== two.svg && one.description !== two.description && plain(one.label) && plain(two.label), id)
}
// Everyday phrases do not give the answer away, and one other name leads to one concept.
const flat = text => ' '+text.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' '
for (const id of parts) {
  const {name,aliases,everyday} = byId.get(id)
  for (const term of [name,...aliases]) for (const phrase of everyday)
    assert(![flat(term), flat(term).trimEnd()+'s ', flat(term).trimEnd()+'es '].some(word => flat(phrase).includes(word)),
      id+': the phrase "'+phrase+'" holds "'+term+'"')
}
const owners = new Map()
for (const {id,name,aliases=[]} of concepts) for (const term of new Set([name,...aliases].map(flat))) {
  assert(!owners.has(term), 'The name or alias'+term+'is used by '+owners.get(term)+' and '+id)
  owners.set(term,id)
}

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

// Search: every listed everyday phrase leads to its own concept first.
const missed = concepts.flatMap(({id,everyday}) => everyday.filter(phrase => {
  const result = search(phrase)
  return !result.exact || result.concepts[0]?.id !== id
}).map(phrase => `"${phrase}" should find ${id} first, found ${search(phrase).concepts[0]?.id}`))
for (const [query,id] of [['sunset light','golden-hour'],['face close up','close-up'],['whole body','full-shot'],
  ['hard to read text','text-contrast'],['text too faint to read','text-contrast'],['Watercolor','watercolor']]) {
  const result = search(query)
  assert(result.exact && result.concepts[0]?.id === id, `"${query}" should find ${id}`)
}
for (const [query,id] of [['watercolor spaceship','watercolor']]) {
  const result = search(query)
  assert(!result.exact && result.concepts.some(x => x.id === id), `"${query}" is a partial match for ${id}`)
}
// Partial matches stay short and are never presented as exact.
for (const query of concepts.flatMap(x => x.everyday.map(phrase => phrase+' qzxv'))) {
  const result = search(query)
  assert(!result.exact && result.concepts.length <= 6, query)
}
for (const query of ['qzxv blorf','zzzz','!!!']) assert.deepEqual(search(query).concepts, [], query)
for (const query of ['','   ']) assert.deepEqual(search(query), {exact:true, concepts:[]})
if (!search('looking up at a person').concepts.some(x => x.id === 'low-angle')) missed.push('"looking up at a person" should include low-angle')
late.push(...missed)
console.log('Checked areas, questions, everyday phrases and search')

// The generated files must match knowledge/.
const built = build()
assert.equal(readFileSync(libraryFile,'utf8'), built.text, 'Stale library.json: run npm run knowledge')
const vectors = JSON.parse(readFileSync(vectorsFile,'utf8'))
const texts = searchTexts(built.library)
assert(texts instanceof Map)
assert.equal(vectors.size, 384)
assert.deepEqual(Object.keys(vectors.concepts), [...texts.keys()])
for (const [id,list] of texts) {
  const entry = vectors.concepts[id]
  assert.equal(entry.fingerprint, fingerprint(list), 'Stale vectors.json: run npm run knowledge ('+id+')')
  assert.equal(Buffer.from(entry.data,'base64').length, vectors.size*list.length, id)
}
assert.equal(readFileSync(vectorsFile,'utf8').trim().split('\n').length, texts.size+2, 'One line for each concept')

// Bad records stop the build. Each case runs on a copy outside the project.
const copy = copyProject()
const rejected = []
try {
  const isolated = await import(pathToFileURL(join(copy,'app/scripts/knowledge.js')))
  assert.equal(isolated.build().text, built.text)
  const path = name => join(copy,'knowledge',name)
  const prepared = JSON.parse(readFileSync(path('areas.json'),'utf8'))
  const pictures = prepared.find(area => area.id === 'image-composition')
  while (pictures.planned.length < 2) pictures.planned.push({title:'Spare '+pictures.planned.length, question:'Spare?'})
  writeFileSync(path('areas.json'), JSON.stringify(prepared))
  const baseline = isolated.build().text
  const attempt = (name,file,change,message) => {
    const original = readFileSync(path(file),'utf8')
    const data = JSON.parse(original)
    writeFileSync(path(file), typeof change === 'string' ? change : (change(data), JSON.stringify(data)))
    try { isolated.build(); rejected.push(name+': accepted') }
    catch (error) { if (!message.test(error.message)) rejected.push(name+': unclear message: '+error.message.split('\n').slice(0,3).join(' | ')) }
    writeFileSync(path(file), original)
  }
  const concept = 'concepts/text-contrast.json', file = 'text-contrast\\.json: '
  const inFile = text => new RegExp(file+text)
  for (const [name,change,message] of [
    ['missing link target', r => r.links[0].to='no-such-concept', /text-contrast: link to missing concept no-such-concept/],
    ['unknown link type', r => r.links[0].type='sort-of', /text-contrast: unknown link type sort-of/],
    ['typed link without reason', r => r.links[0].type='helps', /text-contrast: a helps link needs a reason/],
    ['unknown category', r => r.uses[0].category='no-such-category', /text-contrast: unknown category ui-ux\/no-such-category/],
    ['unknown source', r => r.sources[0].source='no-such-source', /text-contrast: .*no-such-source/],
    ['unknown stage', r => r.stage='finished', /text-contrast: unknown stage finished/],
    ['missing stage', r => delete r.stage, /text-contrast: unknown stage/],
    ['no evidence', r => {r.sources=[]; delete r.evidence}, /text-contrast: needs a source or an evidence note/],
    ['wrong ID', r => r.id='other-id', inFile('the file name must match the ID')],
    ['bad ID', r => r.id='Text Contrast', inFile('the ID must use lowercase')],
    ['missing ID', r => delete r.id, inFile('')],
    ...['name','meaning'].flatMap(field => [
      ['missing '+field, r => delete r[field], inFile(field+' needs plain text')],
      ['number as '+field, r => r[field]=5, inFile(field+' needs plain text')],
      ['markup in '+field, r => r[field]='<b>x</b>', inFile(field+' needs plain text')]]),
    ...['aliases','everyday','uses','links','sources'].flatMap(field => [
      ['missing '+field, r => delete r[field], inFile(field+' must be a list')],
      ['text as '+field, r => r[field]='x', inFile(field+' must be a list')]]),
    ['one phrase', r => r.everyday.length=1, inFile('everyday needs two to five')],
    ['six phrases', r => r.everyday=['a b','c d','e f','g h','i j','k l'], inFile('everyday needs two to five')],
    ['empty phrase', r => r.everyday[0]=' ', inFile('phrases and aliases need plain text')],
    ...['detail','note'].map(field => ['missing use '+field, r => delete r.uses[0][field], inFile(field+' needs plain text')]),
    ['missing place', r => delete r.uses[0].place, inFile('place needs a whole number')],
    ['text as date', r => r.sources[0].accessed='yesterday', inFile('accessed needs a date')],
    ['impossible date', r => r.sources[0].accessed='2026-13-45', inFile('accessed needs a date')],
    ['http cited address', r => r.sources[0].url='http://example.com', inFile('a cited address must start with https')]
  ]) attempt(name, concept, change, message)
  attempt('invalid record JSON', concept, '{ "id": ', /knowledge\/concepts\/text-contrast\.json: /)
  attempt('invalid areas JSON', 'areas.json', '[', /knowledge\/areas\.json: /)
  attempt('invalid sources JSON', 'sources.json', '[', /knowledge\/sources\.json: /)
  attempt('repeated category ID', 'areas.json', a => a.find(area => area.id === 'film').categories.push({...a.find(area => area.id === 'image-composition').categories[0]}), /Category shot-size: the ID must be a unique/)
  attempt('repeated name in an area', concept, r => r.name='Use of color', /ui-ux: two concepts are named use of color/)
  attempt('http source address', 'sources.json', s => s[0].url=s[0].url.replace('https','http'), /Source .*https/)

  // Every object in the records rejects a missing, wrong or unknown field and a null entry, and says where.
  const areaList = JSON.parse(readFileSync(path('areas.json'),'utf8'))
  const planned = areaList.findIndex(area => area.id === 'image-composition')
  const words = record => record.words
  const inRecord = /text-contrast/
  for (const [shape,file,pick,required,optional,where] of [
    ['area','areas.json',a => a[planned],['id','title','lead','categories','planned'],['media'],/areas\.json: Area /],
    ['category','areas.json',a => a[planned].categories[0],['id','title','question'],['comparison'],/areas\.json: Area image-composition: Category /],
    ['planned category','areas.json',a => a[planned].planned[0],['title','question'],[],/areas\.json: Area [a-z-]+: planned category 1/],
    ['source','sources.json',s => s[0],['id','publisher','url'],[],/sources\.json: Source /],
    ['record',concept,r => r,['id','name','meaning','aliases','everyday','uses','links','sources','stage'],['evidence','glance','words'],inRecord],
    ['words',concept,words,['text'],['choices'],inRecord],
    ['use',concept,r => r.uses[0],['area','category','place','detail','note'],['attributes','phrase'],inRecord],
    ['link',concept,r => r.links[0],['type','to'],['why'],inRecord],
    ['citation',concept,r => r.sources[0],['source','cited','accessed'],['url'],inRecord]
  ]) {
    for (const field of required) attempt(`${shape} without ${field}`, file, data => delete pick(data)[field], where)
    for (const field of [...required,...optional]) attempt(`${shape} with wrong ${field}`, file, data => pick(data)[field]=5.5, where)
    attempt(`${shape} with unknown field`, file, data => pick(data).surprise='x', where)
  }
  for (const [name,file,change,where] of [
    ['null area','areas.json',a => a.push(null),/areas\.json: Area /],
    ['null category','areas.json',a => a[planned].categories.push(null),/areas\.json: .*Category /],
    ['null planned category','areas.json',a => a[0].planned.push(null),/areas\.json: .*planned category /],
    ['null source','sources.json',s => s.push(null),/sources\.json: Source /],
    ['null record',concept,'null',inRecord],
    ...['aliases','everyday','uses','links','sources'].map(field => ['null in '+field, concept, r => r[field].push(null), inRecord])
  ]) attempt(name, file, change, where)

  attempt('glance over 60 characters',concept,r => r.glance='x'.repeat(61),/text-contrast/)
  attempt('slot without choices',concept,r => r.words={text:'Use {thing}.'},/text-contrast/)
  attempt('choices without a slot',concept,r => r.words={text:'Use it.',choices:{thing:['a','[b]']}},/text-contrast/)

  // Repeats.
  attempt('repeated area ID','areas.json',a => a.push({...a[planned]}),new RegExp(`Area ${areaList[planned].id}: the ID must be unique`))
  attempt('repeated source ID','sources.json',s => s.push({...s[0], url:'https://example.com/other'}),/Source adobe-rule-of-thirds: the ID must be unique/)
  attempt('repeated source address','sources.json',s => s.push({...s[0], id:'other-source'}),/two sources have the address https:/)
  const meaning = JSON.parse(readFileSync(path('concepts/use-of-color.json'),'utf8')).meaning
  attempt('repeated meaning',concept,r => r.meaning=meaning.toUpperCase(),/two concepts have the same meaning/)
  attempt('two links to one concept',concept,r => r.links.push({type:'helps',to:r.links[0].to,why:'A reason.'}),/text-contrast: two links to use-of-color/)

  // Markup and straight quotes in any text.
  for (const bad of ['<img src=x>','a "quoted" word']) {
    for (const [name,file,change,where] of [
      ['cited',concept,r => r.sources[0].cited=bad,inRecord],
      ['why',concept,r => r.links[0]={type:'helps',to:r.links[0].to,why:bad},inRecord],
      ['attribute value',concept,r => r.uses[0].attributes={measure:bad},inRecord],
      ['attribute name',concept,r => r.uses[0].attributes={[bad]:'x'},inRecord],
      ['detail',concept,r => r.uses[0].detail=bad,inRecord],
      ['phrase',concept,r => r.uses[0].phrase=bad,inRecord],
      ['alias',concept,r => r.aliases=[bad],inRecord],
      ['cited address',concept,r => r.sources[0].url='https://example.com/'+bad,inRecord],
      ['category title','areas.json',a => a[0].categories[0].title=bad,/areas\.json: .*title/],
      ['category question','areas.json',a => a[0].categories[0].question=bad,/areas\.json: .*question/],
      ['comparison','areas.json',a => a[0].categories[0].comparison=bad,/areas\.json: .*comparison/],
      ['planned question','areas.json',a => a[planned].planned[0].question=bad,/areas\.json: .*question/],
      ['publisher','sources.json',s => s[0].publisher=bad,/sources\.json: .*publisher/]
    ]) attempt(`${bad[0] === '<' ? 'markup' : 'quote'} in ${name}`, file, change, where)
  }

  // Evidence notes must be a file that exists, with the heading that is named.
  for (const [name,evidence] of [['folder','research/evidence'],['folder with slash','research/evidence/'],
    ['missing file','research/evidence/none.md'],['missing heading','research/evidence/camera.md#no-such-heading']])
    attempt('evidence '+name, concept, r => r.evidence=evidence, /text-contrast: evidence note .* does not exist/)

  // Composer and the 3D studio need their concepts.
  for (const id of ['close-up','relative-size'])
    attempt(id+' unpublished', `concepts/${id}.json`, r => r.stage='reviewed', new RegExp(id+': Composer or the 3D studio'))
  attempt('Composer concept without phrase','concepts/close-up.json',r => delete r.uses[0].phrase,/close-up: Composer needs a phrase/)

  // Changes across several files. knowledge/ of the copy is restored after each one.
  cpSync(join(copy,'knowledge'), join(copy,'knowledge.saved'), {recursive:true})
  const edit = (file,change) => {
    const data = JSON.parse(readFileSync(path(file),'utf8'))
    change(data)
    writeFileSync(path(file), JSON.stringify(data))
  }
  const records = () => readdirSync(path('concepts')).filter(name => name.endsWith('.json')).map(name => 'concepts/'+name)
  const project = (name,change,message) => {
    try {
      change()
      const result = isolated.build()
      if (message) rejected.push(name+': accepted')
      return result
    } catch (error) {
      if (!message) rejected.push(name+': refused: '+error.message.split('\n').slice(0,3).join(' | '))
      else if (!message.test(error.message)) rejected.push(name+': unclear message: '+error.message.split('\n').slice(0,3).join(' | '))
    } finally {
      rmSync(join(copy,'knowledge'), {recursive:true, force:true})
      cpSync(join(copy,'knowledge.saved'), join(copy,'knowledge'), {recursive:true})
    }
  }
  const renameArea = (from,to) => () => {
    edit('areas.json', a => a.find(area => area.id === from).id = to)
    for (const file of records()) edit(file, r => r.uses.forEach(use => { if (use.area === from) use.area = to }))
  }
  const renameCategory = (from,to) => () => {
    edit('areas.json', a => a.flatMap(area => area.categories).find(category => category.id === from).id = to)
    for (const file of records()) edit(file, r => r.uses.forEach(use => { if (use.category === from) use.category = to }))
  }
  const renameConcept = (from,to) => () => {
    for (const file of records()) edit(file, r => {
      if (r.id === from) r.id = to
      r.links.forEach(link => { if (link.to === from) link.to = to })
    })
    renameSync(path(`concepts/${from}.json`), path(`concepts/${to}.json`))
  }

  project('renamed area', renameArea('image-composition','pictures'), /Area image-composition is missing/)
  for (const {group} of options) project('renamed '+group, renameCategory(group,group+'-new'), new RegExp(`Category ${group} is missing`))
  // The build protects the IDs that have still pictures in the client. A scene without a concept is only a warning.
  for (const {id} of concepts) if (panels.has(id) || studies.has(id) || diagrams.has(id))
    project('renamed concept '+id, renameConcept(id,id+'-new'), new RegExp(`(^|\\n)${id}: the client has a picture`))
  const moved = project('renamed concept with a scene only', renameConcept('ease-out','ease-out-new'))
  assert(moved, 'A concept with only a scene was refused')
  assert((await isolated.checkScenes(moved.library)).some(text => /ease-out\.js.*not used/.test(text)), 'No warning for an unused scene')

  const secondUse = (imagePhrase, otherPhrase) => () => edit('concepts/close-up.json', r => {
    const second = {...r.uses[0], area:'ui-ux', category:'accessible-color', place:90}
    if (!imagePhrase) delete r.uses[0].phrase
    if (!otherPhrase) delete second.phrase
    r.uses.unshift(second)
  })
  project('Composer phrase only in a later area', secondUse(false,true), /close-up: Composer needs a phrase in the first use/)
  project('Composer phrase only in the first area', secondUse(true,false))

  for (const [name,change] of [
    ['two categories', a => a[planned].categories[1].title = a[planned].categories[0].title],
    ['two categories, other case', a => a[planned].categories[1].title = a[planned].categories[0].title.toUpperCase()],
    ['category and planned', a => a[planned].planned[0].title = a[planned].categories[0].title],
    ['two planned', a => a[planned].planned[1].title = a[planned].planned[0].title]
  ]) project('same title: '+name, () => edit('areas.json', change), /Area image-composition: two categories are named /)

  for (const [name,file,change,message] of [
    ['name',concept,r => r.name+=' ',/text-contrast/],['meaning',concept,r => r.meaning=' '+r.meaning,/text-contrast/],
    ['everyday',concept,r => r.everyday[0]+=' ',/text-contrast/],['alias',concept,r => r.aliases=[' x'],/text-contrast/],
    ['detail',concept,r => r.uses[0].detail+='\n',/text-contrast/],['cited',concept,r => r.sources[0].cited+=' ',/text-contrast/],
    ['attribute',concept,r => r.uses[0].attributes={measure:'x '},/text-contrast/],
    ['area title','areas.json',a => a[planned].title+=' ',/Area image-composition/],
    ['category title','areas.json',a => a[planned].categories[0].title+=' ',/Category shot-size/],
    ['category question','areas.json',a => a[planned].categories[0].question+='\t',/Category shot-size/],
    ['publisher','sources.json',d => d[0].publisher+=' ',/Source adobe-rule-of-thirds/]
  ]) project('spaces at the ends of '+name, () => edit(file,change), message)
  for (const field of ['area','category'])
    project(`list as use ${field}`, () => edit(concept, r => r.uses[0][field]=[r.uses[0][field]]), /text-contrast: unknown category/)

  // Titles can change, and so can the ID of a category that no tool names.
  const retitled = project('new category title', () => edit('areas.json', a => a[planned].categories[0].title='Framing size'))
  assert.equal(retitled?.library[planned].groups[0].title, 'Framing size')
  for (const id of ['arrangement','depth','accessible-color']) {
    const renamed = project('renamed '+id, renameCategory(id,id+'-new'))
    assert(renamed?.library.some(area => area.groups.some(group => group.id === id+'-new' && group.concepts.length)), id)
  }
  assert.equal(isolated.build().text, baseline, 'The copy was not restored')

  // npm run knowledge recomputes changed concepts only, and writes nothing when a record is wrong.
  const run = () => execFileSync(process.execPath, [join(copy,'app/scripts/knowledge.js')], {encoding:'utf8', stdio:'pipe', timeout:120000})
  const outputs = () => ['app/src/generated/library.json','app/public/search/vectors.json'].map(name => readFileSync(join(copy,name),'utf8'))
  const start = outputs()
  assert.match(run(), /Search updated for 0\b/)
  assert.deepEqual(outputs(), start)
  const record = JSON.parse(readFileSync(path(concept),'utf8'))
  writeFileSync(path(concept), JSON.stringify({...record, everyday:[...record.everyday.slice(0,3),'washed out writing']}))
  assert.match(run(), /Search updated for 1\b/)
  const changed = outputs(), before = start[1].split('\n')
  assert.deepEqual(changed[1].split('\n').flatMap((line,i) => line === before[i] ? [] : [line.split(':')[0]]), ['"text-contrast"'])
  writeFileSync(path(concept), JSON.stringify({...record, everyday:['one new phrase','and another one']}))
  const other = path('concepts/use-of-color.json')
  writeFileSync(other, readFileSync(other,'utf8').replace('"published"','"finished"'))
  assert.throws(run, /unknown stage finished/)
  assert.deepEqual(outputs(), changed, 'Files were written although a record is wrong')

  // The script does its work when the project is reached through a symbolic link.
  writeFileSync(path(concept), JSON.stringify(record))
  writeFileSync(other, readFileSync(other,'utf8').replace('"finished"','"published"'))
  const link = copy+'-link'
  symlinkSync(copy, link)
  try {
    const said = execFileSync(process.execPath, [join(link,'app/scripts/knowledge.js')], {encoding:'utf8', stdio:'pipe', timeout:120000})
    assert.match(said, /Search updated for 1\b/, 'Run through a symbolic link')
    assert.deepEqual(outputs(), start)
  } finally {
    rmSync(link, {force:true})
  }
} finally {
  rmSync(copy, {recursive:true, force:true})
}
assert.deepEqual(rejected, [], 'Bad records')
console.log('Checked generated files, rejection of bad records and incremental updates')

// Search by meaning, with the same model and vectors as the browser.
export const match = matcher(vectors, await embedder())
const meant = async query => match(query, search(query))
const failures = []
for (const [query,id] of [['glowing rim outlining silhouette','backlighting'],['aquarelle artwork','watercolor'],
  ['polygonal models','low-poly-3d'],['crimson versus emerald indicators','use-of-color'],['vast panorama, tiny hiker','wide-shot']]) {
  assert.deepEqual(search(query).concepts, [], query+' must share no words')
  const result = await meant(query)
  if (result.exact || result.concepts[0]?.id !== id) failures.push(`"${query}" should find ${id} first as a close match`)
}
for (const query of ['how to bake sourdough bread','quarterly tax return deadline','my car engine will not start','best hotels in Tokyo',
  'reset my email password','what is the capital of France','symptoms of the flu','cheap flights to London',
  'python list comprehension','football match results','train a puppy to sit','qzxv blorf']) {
  const found = (await meant(query)).concepts.map(x => x.id)
  if (found.length) failures.push(`unrelated "${query}" returns ${found}`)
}
for (const {id,name,everyday} of concepts) for (const query of [name, name.toUpperCase(), ...everyday]) {
  const result = await meant(query)
  if (!result.exact || result.concepts[0]?.id !== id) failures.push(`"${query}" should stay an exact match for ${id}`)
}
// Twenty descriptions written for this check, apart from the records. Specification 010 asks for 16.
const described = [
  ['you can see her from shoes to hair','full-shot'],['the lens is pointed upward from near the floor','low-angle'],
  ['viewed from a balcony, the subject appears beneath us','high-angle'],['we meet the persons gaze straight on, neither above nor below','eye-level'],
  ['tight crop on a face','close-up'],['cropped at the waist','medium-shot'],['tiny hiker inside a huge landscape','wide-shot'],
  ['the sky is overcast and the illumination is gentle','soft-daylight'],['everything glows amber just before dusk','golden-hour'],
  ['a glowing rim outlines the silhouette','backlighting'],['one cheek is bright and the other sits in shadow','side-lighting'],
  ['pigments bleeding softly into paper','watercolor'],['retro 8-bit sprites','pixel-art'],['faceted polygon models','low-poly-3d'],
  ['indistinguishable from a photograph','photorealism'],['roads and fences guide your gaze to the lighthouse','leading-lines'],
  ['gap above the hair is tiny','headroom'],['breathing space in the direction she talks','speaking-room'],
  ['I can barely make out the pale gray caption','text-contrast'],['red and green dots are the only way to know if it failed','use-of-color']]
let first = 0
const lost = []
for (const [query,id] of described) {
  const result = await meant(query)
  if (result.concepts[0]?.id === id) first++
  // A right answer that word search shows must not disappear when the model arrives.
  if (search(query).concepts.some(x => x.id === id) && !result.concepts.some(x => x.id === id))
    lost.push(`"${query}": word search shows ${id}, combined search drops it`)
}
console.log('Meaning search: right concept first for', first, 'of', described.length)
if (first < 16) late.push('only '+first+' of 20 descriptions find the right concept first')
late.push(...failures, ...lost)

// Specification 011 asks for 16 of 20 new descriptions. They were written before the records were opened.
const partDescriptions = [
  ['a box pops up in the middle and I must answer it before I can do anything else','modal-dialog'],
  ['the whole screen goes dim and a window asks are you sure','modal-dialog'],
  ['a panel slides in from the side of the screen','drawer'],
  ['the hamburger button makes a menu glide out from the edge','drawer'],
  ['a little floating card with buttons stuck to the thing I clicked','popover'],
  ['small bubble with an arrow opens next to a button and closes when I click elsewhere','popover'],
  ['tiny text label appears when my mouse hovers over an icon','tooltip'],
  ['row of headings where clicking one swaps the content underneath','tabs'],
  ['the little path at the top like Home > Shoes > Boots','breadcrumbs'],
  ['numbers at the bottom of search results to go to the next batch','pagination'],
  ['previous and next buttons with page numbers under a long list','pagination'],
  ['the sliding on off thing in phone settings','switch'],
  ['a box where I type and the suggestions below get narrower','combobox'],
  ['dropdown that I can also write in to filter the choices','combobox'],
  ['a short message slides up at the bottom and vanishes by itself','toast'],
  ['brief confirmation after saving that I do not have to close','toast'],
  ['gray placeholder shapes shown while the page is still loading','skeleton-screen'],
  ['shimmering empty boxes before the real content arrives','skeleton-screen'],
  ['red warning right under the form field as soon as I fill it wrong','inline-validation'],
  ['the form tells me next to the email box that it is missing something before I submit','inline-validation']]
const partMisses = []
for (const [query,id] of partDescriptions) {
  const found = (await meant(query)).concepts[0]?.id
  if (found !== id) partMisses.push(`"${query}" should find ${id} first, found ${found}`)
}
console.log('UI part search: right concept first for', partDescriptions.length - partMisses.length, 'of', partDescriptions.length)
if (partDescriptions.length - partMisses.length < 16) late.push(...partMisses)
for (const query of ['how do I fix a leaking kitchen tap', 'convert dollars to rupees', 'best recipe for chicken biryani', 'my wifi keeps disconnecting', 'when does the next train to Chennai leave'])
  { const found = (await meant(query)).concepts.map(x => x.id); if (found.length) late.push(`unrelated "${query}" returns ${found}`) }
// An unrelated password question finds nothing, and the description of a shake still finds it.
for (const query of ['reset my email password','forgot my password']) {
  const found = (await meant(query)).concepts.map(x => x.id)
  if (found.length) late.push(`"${query}" should find nothing, found ${found}`)
}
{ const found = (await meant('says no when password is wrong')).concepts[0]?.id; if (found !== 'shake') late.push('"says no when password is wrong" should find shake, found '+found) }
for (const [query,id] of [['robotic','linear']]) { const found = search(query).concepts[0]?.id; if (found !== id) late.push(`"${query}" should find ${id}, found ${found}`) }
// Short wordings that missed in the first review of specification 011, fixed in the records.
for (const [query,id] of [['popup','modal-dialog'],['pop up','modal-dialog'],['help bubble on a question mark','tooltip'],
  ['autocomplete','combobox'],['password too short message','inline-validation'],['switch between sections without reloading','tabs']])
  { const found = (await meant(query)).concepts[0]?.id; if (found !== id) late.push(`"${query}" should find ${id} first, found ${found}`) }
assert.deepEqual(late, [], 'Record faults')
