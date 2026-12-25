// Every scene is one file, <area>/<concept id>.js. It may import ../kit.js and helpers in its folder whose names start with _.
// Adding the file is enough. A scene is used only when a published concept has the same ID.
// Each one loads when it is first needed. Vite turns the glob into lazy imports. Node has no glob, so it reads the folders.
let files
try {
  files = import.meta.glob(['./*/*.js', '!./*/_*.js'])
} catch {
  const {readdirSync} = process.getBuiltinModule('node:fs')
  files = Object.fromEntries(readdirSync(new URL('./', import.meta.url), {recursive:true})
    .filter(path => /^[^/]+\/[^_/][^/]*\.js$/.test(path))
    .map(path => ['./' + path, () => import(/* @vite-ignore */ './' + path)]))
}
// The catalog check rejects two files with the same ID.
export const sceneFiles = Object.keys(files).map(path => path.slice(2))
export const scenes = new Map(Object.entries(files).map(([path, load]) => [path.slice(path.lastIndexOf('/') + 1, -3), load]))
