// The words to copy. A {slot} in the text is a choice inside the sentence.
const slots = /\{([^{}]+)\}/g
const picks = new Map()
const picked = (x, name) => picks.get(x.id + '/' + name) || 0
const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export const copyText = x => x.words.text.replace(slots, (slot, name) => x.words.choices?.[name]?.[picked(x, name)] ?? slot)

export function sentence(x) {
  // Splitting on a captured name puts the text at even places and the slots at odd ones.
  const parts = x.words.text.split(slots)
  return parts.map((part, i) => {
    if (i % 2 === 0) return escape(i ? part.replace(/^[.,:;)]+/, '') : part)
    const options = x.words.choices[part]
    const list = options.map((option, n) =>
      `<option value="${n}"${n === picked(x, part) ? ' selected' : ''}>${escape(option)}</option>`).join('')
    // Punctuation stays on the same line as the choice before it.
    const after = parts[i + 1].match(/^[.,:;)]*/)[0]
    // A select cannot wrap its text. The chosen words are plain text, and the select lies over them unseen.
    return `<span class="slot"><span class="pick"><span aria-hidden="true">${escape(options[picked(x, part)])}</span><select data-slot="${part}" aria-label="Choose: ${part.replaceAll('-', ' ')}">${list}</select></span>${after}</span>`
  }).join('')
}
export function choose(x, select, root) {
  picks.set(x.id + '/' + select.dataset.slot, Number(select.value))
  for (const other of root.querySelectorAll(`select[data-slot="${select.dataset.slot}"]`)) {
    other.value = select.value
    other.previousElementSibling.textContent = select.selectedOptions[0].textContent
  }
}

// Copies and says so on the button. Where the clipboard is closed, the text is selected for the person.
export async function copy(x, button, host) {
  const text = copyText(x), status = document.querySelector('#copy-status')
  host.querySelectorAll('.fallback').forEach(node => node.remove())
  const done = () => {
    button.textContent = 'Copied'
    status.textContent = `Copied the words for ${x.name}.`
    clearTimeout(button.reset)
    button.reset = setTimeout(() => { button.textContent = 'Copy words'; status.textContent = '' }, 2200)
  }
  try {
    await navigator.clipboard.writeText(text)
    return done()
  } catch {}
  const area = document.createElement('textarea')
  area.className = 'fallback'
  area.readOnly = true
  area.value = text
  area.setAttribute('aria-label', 'Text to copy')
  host.append(area)
  area.select()
  let copied = false
  try { copied = document.execCommand('copy') } catch {}
  if (copied) {
    area.remove()
    return done()
  }
  status.textContent = 'Not copied yet. The text is selected. Press Ctrl+C or ⌘C, or hold and choose Copy.'
  area.insertAdjacentHTML('afterend', `<p class="fallback">${status.textContent}</p>`)
}
