// Downloads the search model once. The files stay out of Git. Each must match its recorded checksum.
import {createHash} from 'node:crypto'
import {existsSync, mkdirSync, readFileSync, renameSync, writeFileSync} from 'node:fs'

const source = 'https://huggingface.co/Xenova/all-MiniLM-L6-v2/resolve/751bff37182d3f1213fa05d7196b954e230abad9/'
const folder = new URL('../public/search/model/', import.meta.url)
const files = {
  'onnx/model_quantized.onnx':'afdb6f1a0e45b715d0bb9b11772f032c399babd23bfc31fed1c170afc848bdb1',
  'tokenizer.json':'da0e79933b9ed51798a3ae27893d3c5fa4a201126cef75586296df9b4d2c62a0',
  'tokenizer_config.json':'9261e7d79b44c8195c1cada2b453e55b00aeb81e907a6664974b4d7776172ab3'
}
const target = path => new URL(path.split('/').at(-1), folder)
const valid = (bytes, sum) => createHash('sha256').update(bytes).digest('hex') === sum

export async function download() {
  mkdirSync(folder, {recursive:true})
  await Promise.all(Object.entries(files).map(async ([path, sum]) => {
    if (existsSync(target(path)) && valid(readFileSync(target(path)), sum)) return
    const response = await fetch(source + path, {signal:AbortSignal.timeout(120000)})
    if (!response.ok) throw new Error(`${path}: ${response.status}`)
    const bytes = Buffer.from(await response.arrayBuffer())
    if (!valid(bytes, sum)) throw new Error(`${path} does not match its checksum`)
    // Commands that run at the same time never read a half written file.
    const part = new URL(`${path.split('/').at(-1)}.${process.pid}.tmp`, folder)
    writeFileSync(part, bytes)
    renameSync(part, target(path))
  }))
}

export async function embedder() {
  await download()
  const [ort, {createEmbedder}] = await Promise.all([import('onnxruntime-web/wasm'), import('../src/shared/embed.js')])
  const read = path => readFileSync(target(path))
  return createEmbedder(ort, read('model_quantized.onnx'), JSON.parse(read('tokenizer.json')), JSON.parse(read('tokenizer_config.json')))
}

if (import.meta.main) {
  await download()
  console.log('The search model is ready')
}
