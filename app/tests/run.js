import './catalog.js'
import {createServer, preview} from 'vite'
import {checkWorkspace} from './workspace.js'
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
