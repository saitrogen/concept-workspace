import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {createServer, preview} from 'vite'
import {checkWorkspace} from './workspace.js'
import {groups,byId,savedIds} from '../src/shared/library.js'
import {panels,studies,symbols} from '../src/shared/presentation.js'
import {options,slot} from '../src/features/composer/options.js'

const concepts=groups.flatMap(group=>group.concepts)
assert.equal(byId.size,17)
assert.equal(byId.size,concepts.length)
assert.equal(slot.size,14)
assert.equal(studies.size,3)
assert.deepEqual([...savedIds([0,13,0,99,null,'relative-size'])],['close-up','low-poly-3d','relative-size'])
for(const {id} of groups)assert.ok(symbols[id])
for(const {group,choices} of options){
 const members=groups.find(g=>g.id===group).concepts
 for(const id of Object.keys(choices))assert(members.some(x=>x.id===id&&x.phrase))
}
for(const {id,related,attributes,sources,short,detail,note} of concepts){
 assert.match(id,/^[a-z0-9]+(-[a-z0-9]+)*$/)
 assert(short&&detail&&note&&related.length&&related.every(target=>target!==id&&byId.has(target)),id)
 if(studies.has(id)){
  assert(!slot.has(id)&&Object.keys(attributes).length&&sources.length)
  for(const s of sources)assert(s.title&&s.publisher&&s.accessed&&new URL(s.url).protocol==='https:')
  assert(existsSync('public/images/'+id+'.png'))
 }else{
  const {sheet,panel}=panels.get(id)
  assert(panel<4&&existsSync('public/images/'+sheet+'.png'))
 }
}

const host = '127.0.0.1'
const server = process.argv.includes('--static')
  ? await preview({base: '/concept-workspace/', appType: 'mpa', preview: {host, port: 4190}})
  : await createServer({server: {host, port: 4191}})

try {
  if (!server.httpServer.listening) await server.listen()
  const url = server.resolvedUrls.local[0]
  console.log('Testing', url)
  await checkWorkspace(url)
} finally {
  await server.close()
}
