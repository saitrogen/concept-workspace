// Every check that a release needs, with one result. Usage: npm run verify
// Independent parts run at the same time. The catalog check runs once: --only leaves it out of the browser runs.
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {audit} from './road.js'
import {suites} from '../tests/workspace.js'

const app = fileURLToPath(new URL('../', import.meta.url))
const only = '--only=' + Object.keys(suites)
const failed = []
function part(name, ...args) {
  const started = Date.now()
  return new Promise(done => {
    let output = ''
    const child = spawn(process.execPath, args, {cwd:app})
    for (const stream of [child.stdout, child.stderr]) stream.on('data', data => output += data)
    child.on('close', code => {
      console.log(`${code ? 'FAILED' : 'passed'}  ${name}  (${Math.round((Date.now() - started) / 1000)} s)`)
      if (code) { failed.push(name); console.log(output) }
      done(!code)
    })
  })
}

const {problems, notes} = await audit()
for (const note of notes) console.log('note    ' + note)
console.log(`${problems.length ? 'FAILED' : 'passed'}  entries on the road`)
if (problems.length) { failed.push('entries on the road'); console.log(problems.join('\n')) }

// The two browser runs never overlap: their timing checks fail on a busy machine.
const catalog = part('catalog', 'tests/catalog.js'), build = part('build', 'node_modules/vite/bin/vite.js', 'build', '--base=./')
await part('browser, development', 'tests/run.js', only)
if (await build) await part('browser, static build', 'tests/run.js', '--static', only)
else failed.push('browser, static build: not run')
await catalog
console.log(failed.length ? `\nVERIFY FAILED: ${failed.join(', ')}` : '\nVERIFY PASSED')
process.exitCode = failed.length ? 1 : 0
