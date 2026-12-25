import {byId} from './library.js'

// Word search misses descriptions that share no words with a concept. A small language model fills that gap.
// It runs on this device and sends nothing. Word search still works if it cannot load.
// A concept that also shares a word needs a little less closeness.
const lowest = .42, lowestWithWord = .38, spread = .15, most = 6
let loading

async function load() {
  const read = async (path, kind) => {
    const response = await fetch('./search/' + path)
    if (!response.ok) throw new Error(path + ' ' + response.status)
    return response[kind]()
  }
  // Read the small files first. A missing model then stops the larger download.
  const [vectors, tokenizer, config] = await Promise.all(
    ['vectors.json', 'model/tokenizer.json', 'model/tokenizer_config.json'].map(path => read(path, 'json')))
  const [ort, {default:wasm}, {createEmbedder}, model] = await Promise.all([
    import('onnxruntime-web/wasm'), import('onnxruntime-web/ort-wasm-simd-threaded.wasm?url'),
    import('./embed.js'), read('model/model_quantized.onnx', 'arrayBuffer')])
  ort.env.wasm.wasmPaths = {wasm}
  return matcher(vectors, await createEmbedder(ort, new Uint8Array(model), tokenizer, config))
}

export function matcher({size, concepts}, embed) {
  const rows = Object.entries(concepts).filter(([id]) => byId.has(id))
    .map(([id, {data}]) => [id, Int8Array.from(atob(data), letter => letter.charCodeAt(0))])
  return async (query, words) => {
    const vector = await embed(query)
    const closeness = new Map(rows.map(([id, bytes]) => {
      let best = -1
      for (let start = 0; start < bytes.length; start += size) {
        let sum = 0
        for (let i = 0; i < size; i++) sum += vector[i] * bytes[start + i] / 127
        best = Math.max(best, sum)
      }
      return [id, best]
    }))
    return combine(closeness, words)
  }
}

// Shared words add confidence to the meaning score, most of all for the best word matches.
function combine(closeness, words) {
  const score = new Map(closeness)
  words.concepts.slice(0, 5).forEach(({id}, place) => score.set(id, (score.get(id) || 0) + .12 / (place + 1)))
  const ranked = [...score].sort((a, b) => b[1] - a[1]).map(([id]) => id)
  const shared = new Set(words.concepts.map(({id}) => id))
  const floor = id => shared.has(id) ? lowestWithWord : lowest
  const matched = new Set(words.exact ? words.concepts.map(({id}) => id) : [])
  const best = ranked[0]
  if (matched.has(best)) return {exact:true, concepts:ranked.filter(id => matched.has(id)).map(id => byId.get(id))}
  const top = closeness.get(best)
  const close = ranked.filter(id => matched.has(id) || closeness.get(id) >= Math.max(floor(id), top - spread))
  return {exact:false, concepts:close.slice(0, most).map(id => byId.get(id))}
}

export const loadMeaning = () => loading ??= navigator.connection?.saveData
  ? Promise.resolve(null)
  : load().catch(error => { console.info('Search by meaning is unavailable.', error.message); return null })
