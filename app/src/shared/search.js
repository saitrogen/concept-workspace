import {usesOf} from './library.js'

// People describe an idea before they know its name, so everyday phrases count almost as much as names.
const ignored = new Set(`a an and are as at be but by can do does for from has have he her him his how i if in is it its
  just like make makes me my not of on or put she so some someone something that the their them there they this to
  very want was we what when where which who with you your`.split(/\s+/))
const spelling = {colour:'color', colours:'color', coloured:'color', grey:'gray', centre:'center', centred:'center'}
const stem = word => word.length > 5 ? word.replace(/(ing|ed|es|s)$/,'') : word.length > 3 ? word.replace(/s$/,'') : word
const words = text => text.toLowerCase().replace(/['’]s\b/g,'').split(/[^\p{L}\p{N}]+/u)
  .filter(Boolean).map(word => spelling[word] || word)

// People also write a hyphenated name as one word, such as closeup.
const joined = text => text + ' ' + (text.match(/\w+(-\w+)+/g) || []).join(' ').replaceAll('-','')

const index = [...usesOf.values()].map(uses => {
  const [{concept}] = uses
  const fields = [
    [4, concept.name],
    [3, [...concept.aliases, ...concept.everyday].join(' ')],
    [2, [concept.short, concept.glance].join(' ')],
    // The words to copy hold other terms. The rule for reduced motion is the same everywhere, so it says nothing.
    [1, [...uses.flatMap(use => [use.concept.detail, use.group.title, use.group.question, use.area.title]),
      concept.words?.text.replace(/[^.]*reduced motion[^.]*\./g, '')].join(' ')]
  ]
  const phrases = concept.everyday.map(text => ' ' + words(text).join(' ') + ' ')
  return {concept, phrases, name:' ' + words(concept.name).join(' ') + ' ', fields:fields.map(([weight, text]) => [weight, words(joined(text))])}
})

function weigh(term, fields) {
  for (const [weight, list] of fields) {
    if (list.some(word => word.startsWith(term) || stem(word) === stem(term))) return weight
  }
  return 0
}

// A word found in few concepts says more than a common one, such as person or camera.
// exact is false when no concept matches every word and the closest ones are returned.
export function search(query) {
  const all = words(query)
  const useful = all.filter(word => !ignored.has(word))
  const terms = [...new Set(useful.length ? useful : all)]
  if (!terms.length) return {exact:true, concepts:[]}
  const whole = ' ' + all.join(' ') + ' '
  const rows = index.map(({concept, phrases, name, fields}) => ({
    concept,
    weights:terms.map(term => weigh(term, fields)),
    // The same words in the same order are stronger evidence than the same words scattered.
    // A query that is the whole name counts too: another entry's phrase with that word must not outrank it.
    boost:name === whole || phrases.some(phrase => phrase.includes(whole)) ? 1.5 : 1
  }))
  const rarity = terms.map((_, i) => Math.log(1 + rows.length / Math.max(1, rows.filter(row => row.weights[i]).length)))
  const total = rarity.reduce((a, b) => a + b)
  const ranked = rows.map(({concept, weights, boost}) => ({
    concept,
    all:weights.every(Boolean),
    strong:weights.some(weight => weight > 1),
    share:weights.reduce((sum, weight, i) => sum + (weight ? rarity[i] : 0), 0) / total,
    score:boost * weights.reduce((sum, weight, i) => sum + weight * rarity[i], 0)
  })).sort((a, b) => b.score - a.score)
  const exact = ranked.some(row => row.all)
  const closest = ({strong, share, score}) => strong && share >= .3 && score >= ranked[0].score * .6
  return {exact, concepts:ranked.filter(row => row.all || closest(row)).slice(0, exact ? undefined : 6).map(row => row.concept)}
}
