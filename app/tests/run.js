import {createServer, preview} from 'vite'
import {runSuite, suites, defects} from './workspace.js'
const host = '127.0.0.1'
const isStatic = process.argv.includes('--static')
// --only=explore,search,entries runs some browser parts and skips the catalog check.
const only = process.argv.find(arg => arg.startsWith('--only='))?.slice(7).split(',')
// A catalog failure still fails the run, but it must not hide the browser checks.
let catalogFailure
if (!only) try { await import('./catalog.js') } catch (error) { catalogFailure = error; console.log(error.message) }
const ports = isStatic ? {explore:4190, search:4193, entries:4194} : {explore:4191, search:4195, entries:4196}

// Each part has its own server and browser, so that they can run at the same time.
const results = await Promise.allSettled(Object.keys(suites).filter(name => !only || only.includes(name)).map(async name => {
  const port = ports[name]
  const server = isStatic
    ? await preview({base: '/concept-workspace/', appType: 'mpa', preview: {host, port, strictPort: true}})
    : await createServer({server: {host, port, strictPort: true}})
  try {
    if (!server.httpServer.listening) await server.listen()
    const url = server.resolvedUrls.local[0]
    console.log('Testing', name, url)
    await runSuite(name, url)
  } finally {
    await server.close()
  }
}))
for (const {status, reason} of results) if (status === 'rejected') defects.push(String(reason.stack || reason))
if (catalogFailure) defects.push('catalog: ' + catalogFailure.message)
if (defects.length) {
  console.log(`\n${defects.length} failures\n` + defects.join('\n\n'))
  process.exitCode = 1
} else console.log('All browser checks passed')
