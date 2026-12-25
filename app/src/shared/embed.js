import {Tokenizer} from '@huggingface/tokenizers'

// Turns a short text into a direction. Texts with similar meanings point the same way.
// The browser and scripts/knowledge.js share this code, so their results are comparable.
export async function createEmbedder(ort, model, tokenizerData, tokenizerConfig) {
  ort.env.wasm.numThreads = 1
  const tokenizer = new Tokenizer(tokenizerData, tokenizerConfig)
  const session = await ort.InferenceSession.create(model, {executionProviders:['wasm']})
  const run = async text => {
    const ids = tokenizer.encode(text).ids.slice(0, 256)
    const tensor = value => new ort.Tensor('int64', BigInt64Array.from(ids, value), [1, ids.length])
    const {last_hidden_state:{data, dims}} = await session.run({
      input_ids:tensor(id => BigInt(id)), attention_mask:tensor(() => 1n), token_type_ids:tensor(() => 0n)
    })
    const size = dims[2], vector = new Float32Array(size)
    for (let i = 0; i < data.length; i++) vector[i % size] += data[i]
    const length = Math.hypot(...vector)
    return vector.map(value => value / length)
  }
  // A session runs one text at a time.
  let queue = Promise.resolve()
  return text => {
    const result = queue.then(() => run(text))
    queue = result.catch(() => {})
    return result
  }
}
