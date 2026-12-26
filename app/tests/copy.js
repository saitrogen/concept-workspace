import {cpSync,mkdtempSync,realpathSync,symlinkSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

// A throwaway copy of the project, so that tests can change records without touching knowledge/.
export function copyProject() {
  const project = fileURLToPath(new URL('../../', import.meta.url))
  const copy = realpathSync(mkdtempSync(join(tmpdir(),'concept-copy-')))
  // The road commands also read the specifications, the guides and the test data.
  for (const path of ['knowledge','research','specs','docs','AGENTS.md','README.md','.gitignore','app/AGENTS.md','app/README.md',
    'app/index.html','app/src','app/public','app/scripts','app/tests','app/package.json'])
    cpSync(join(project,path), join(copy,path), {recursive:true})
  writeFileSync(join(copy,'package.json'), '{"type":"module"}')
  symlinkSync(join(project,'app/node_modules'), join(copy,'app/node_modules'))
  return copy
}
