import {cpSync,mkdtempSync,realpathSync,symlinkSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

// A throwaway copy of the project, so that tests can change records without touching knowledge/.
export function copyProject() {
  const project = fileURLToPath(new URL('../../', import.meta.url))
  const copy = realpathSync(mkdtempSync(join(tmpdir(),'concept-copy-')))
  for (const path of ['knowledge','research','app/index.html','app/src','app/public','app/scripts'])
    cpSync(join(project,path), join(copy,path), {recursive:true})
  writeFileSync(join(copy,'package.json'), '{"type":"module"}')
  writeFileSync(join(copy,'app/package.json'), '{"type":"module"}')
  symlinkSync(join(project,'app/node_modules'), join(copy,'app/node_modules'))
  return copy
}
