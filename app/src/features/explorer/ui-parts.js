// Screen parts share one small app window. Each pair comes from one function, so only the taught change can move.
const ink = '#191b28', sub = '#5d6474', purple = '#6741e7', tint = '#ede9fd', gray = '#dcdee6', edge = '#8b90a0'

const rect = (x, y, w, h, fill, r = 8, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`
const bar = (x, y, w, h = 8, fill = gray) => rect(x, y, w, h, fill, h / 2)
const text = (x, y, words, size = 15, fill = ink, weight = 500, extra = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" ${extra}>${words}</text>`
const middle = 'text-anchor="middle"'
const line = (d, color = ink, width = 2.5) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
const circle = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const button = (x, y, w, words, primary = true, h = 34) =>
  rect(x, y, w, h, primary ? purple : 'white', 9, primary ? '' : `stroke="${edge}" stroke-width="1.5"`) +
  text(x + w / 2, y + h / 2 + 5.5, words, 15, primary ? 'white' : ink, 600, middle)
// The floating parts share one shadow, drawn as a soft offset shape because SVG filters need IDs.
const raised = (x, y, w, h, fill = 'white', r = 12) =>
  rect(x - 3, y, w + 6, h + 8, ink, r + 3, 'opacity=".07"') + rect(x, y + 2, w, h + 2, ink, r, 'opacity=".12"') +
  rect(x, y, w, h, fill, r)
// An arrow pointer whose tip is at x, y.
const pointer = (x, y) =>
  `<path transform="translate(${x} ${y}) scale(1.25)" d="M0 0v24l6-6 4 10 6-2.500-4-9.500h9Z" fill="${ink}" stroke="white" stroke-width="1.8" stroke-linejoin="round"/>`
const frame = (back, body, paper = 'white', dots = '#c5c8d3') =>
  rect(0, 0, 360, 240, back, 0) + rect(18, 16, 324, 208, paper, 14) +
  [34, 46, 58].map(x => circle(x, 30, 3.500, dots)).join('') + body
const scrim = rect(18, 16, 324, 208, ink, 14, 'opacity=".58"')
const state = (label, description, svg) => ({label, description, svg})

function modal(open) {
  const page = bar(40, 56, 110, 12) + rect(40, 80, 132, 92, '#e9eaf0') + rect(188, 80, 132, 92, '#e9eaf0') +
    bar(40, 188, 180) + bar(40, 204, 120)
  const box = scrim + raised(62, 62, 236, 136) + text(180, 98, 'Delete photo?', 21, ink, 700, middle) +
    text(180, 122, 'This cannot be undone.', 14, sub, 500, middle) +
    button(78, 144, 96, 'Cancel', false, 38) + button(186, 144, 96, 'Delete', true, 38)
  return state(open ? 'Open' : 'Closed', open
    ? 'A box asking “Delete photo?” with Cancel and Delete buttons sits in the middle, and the page behind it is dimmed.'
    : 'The box is closed and the whole page is bright and ready to use again.',
    frame('#dcd6fa', page + (open ? box : '')))
}

function drawer(open) {
  const menu = line('M36 52h20M36 59h20M36 66h20')
  const page = menu + bar(70, 55, 90, 10) + rect(40, 82, 280, 80, '#e9eaf0') + bar(40, 178, 250) + bar(40, 196, 190)
  const item = (y, words, icon, on) => (on ? rect(28, y - 22, 140, 34, tint) : '') +
    `<g transform="translate(38 ${y - 15})">${line(icon, on ? purple : ink, 2)}</g>` +
    text(66, y, words, 16, on ? purple : ink, on ? 700 : 500)
  const panel = scrim + rect(180, 16, 6, 208, ink, 0, 'opacity=".2"') +
    `<path d="M32 16H180V224H32Q18 224 18 210V30Q18 16 32 16Z" fill="white"/>` +
    text(36, 49, 'Menu', 19, ink, 700) + line('M149 36l14 14M163 36l-14 14') +
    item(94, 'Home', 'M1 9l8-7 8 7M3 8v9h12V8', true) +
    item(134, 'Photos', 'M1 2h16v14H1zM3 14l4-5 3 3 2-2 3 4', false) +
    item(174, 'Settings', 'M1 5h16M1 13h16M6 2v6M12 10v6', false)
  return state(open ? 'Open' : 'Closed', open
    ? 'A tall menu panel has slid in from the left edge and covers part of the dimmed page.'
    : 'The panel is gone past the left edge, leaving the whole page and its three-line menu button.',
    frame('#cfe2fa', page + (open ? panel : '')))
}

function popover(open) {
  const page = bar(250, 100, 70, 10) + bar(250, 120, 48) + rect(40, 150, 280, 58, '#e9eaf0')
  const trigger = button(44, 48, 112, '', false, 38) +
    `<g transform="translate(62 58)">${line('M9 12V2M5 6l4-4 4 4M5 9H2v9h14V9h-3', ink, 2)}</g>` +
    text(90, 72.500, 'Share', 17, ink, 600)
  const bubble = raised(34, 102, 196, 108) +
    rect(34, 102, 196, 108, 'none', 12, `stroke="${purple}" stroke-width="2.500"`) +
    `<path d="M84 103L100 88L116 103" fill="white" stroke="${purple}" stroke-width="2.500" stroke-linejoin="round"/>` +
    rect(86, 100.500, 28, 4, 'white', 0) +
    text(50, 132, 'Anyone with the link', 15, ink, 700) + text(50, 152, 'can view this album', 14, sub) +
    button(50, 164, 120, 'Copy link')
  return state(open ? 'Open' : 'Closed', open
    ? 'A small box with a Copy link button hangs from the Share button and points at it, and the page is not dimmed.'
    : 'The small box is closed and only the Share button remains.',
    frame('#d3ece4', page + trigger + (open ? bubble : '')))
}

function tooltip(hover) {
  const page = bar(40, 48, 120, 10) + bar(40, 64, 200)
  const tool = (x, icon, on) => rect(x, 140, 56, 56, on ? tint : '#f1f2f6', 12, on ? `stroke="${purple}" stroke-width="2"` : '') +
    `<g transform="translate(${x + 14} 154)">${line(icon)}</g>`
  const tools = tool(78, 'M14 1l4 8.500 9 1-7 6 2 9.500-8-5-8 5 2-9.500-7-6 9-1Z') +
    tool(152, 'M2 3h24v7H2zM4 10v15h20V10M10 16h8', hover) +
    tool(226, 'M3 6h22M10 6V2h8v4M6 6l2 20h12l2-20M12 11v10M16 11v10')
  const tip = raised(116, 78, 128, 46, ink, 9) + `<path d="M169 123l11 12 11-12Z" fill="${ink}"/>` +
    text(180, 108, 'Archive', 21, 'white', 600, middle)
  return state(hover ? 'Pointing' : 'Pointer away', hover
    ? 'The pointer rests on the box icon, and a small dark label above it says “Archive”.'
    : 'The pointer has moved away from the box icon, so the label is gone.',
    frame('#f8e5cc', page + tools + (hover ? tip + pointer(188, 178) : pointer(290, 190))))
}

function tabs(chosen) {
  const names = ['Details', 'Reviews', 'Photos']
  const strip = rect(30, 82, 300, 42, '#e4e5ed', 10) + line('M30 124H330', purple) + names.map((name, i) => {
    const x = 34 + i * 98
    return i === chosen
      ? `<path d="M${x} 124V88q0-10 10-10h76q10 0 10 10v36" fill="white" stroke="${purple}" stroke-width="3"/>` +
        rect(x + 16, 112, 64, 4, purple, 2) + text(x + 48, 104, name, 18, purple, 700, middle)
      : text(x + 48, 109, name, 16, sub, 500, middle)
  }).join('')
  const star = x => `<path transform="translate(${x} 140)" d="M10 0l3 6.500 7 .8-5 5 1.500 7-6.500-3.500-6.500 3.500 1.500-7-5-5 7-.8Z" fill="${ink}"/>`
  const panel = chosen
    ? [46, 70, 94, 118, 142].map(star).join('') + text(172, 156, '128 reviews', 15, sub) +
      text(46, 186, '“Great view at the top.”', 16) + bar(46, 200, 190)
    : text(46, 156, 'Length: 6 km', 16) + text(46, 182, 'Climb: 320 m', 16) + bar(46, 200, 220) +
      line('M220 180l26-34 18 22 14-16 28 28Z', edge)
  return state(chosen ? 'Second tab' : 'First tab', chosen
    ? 'The Reviews tab is selected and the panel below shows star ratings, while the rest of the page is unchanged.'
    : 'Three tabs sit side by side, with Details selected and its length and climb shown below.',
    frame('#e1dcfb', text(36, 62, 'Lake trail', 19, ink, 700) + strip + panel))
}

function crumbs(deep) {
  const chevron = x => line(`M${x} 69l8 8-8 8`, sub, 3)
  const link = (x, words, width) => text(x, 84, words, 21, purple, 600) + line(`M${x} 91h${width}`, purple, 2)
  const trail = rect(28, 52, deep ? 294 : 204, 50, tint, 11) + link(40, 'Home', 54) + chevron(108) +
    (deep ? link(130, 'Shoes', 58) + chevron(203) + text(226, 84, 'Boots', 21, ink, 800)
      : text(130, 84, 'Shoes', 21, ink, 800))
  // The Boots page holds boots only. The Shoes page above it holds every kind.
  const shapes = ['M27 160h17v17l16 6q6 3 4 10H27Z', 'M20 172q7 5 14 0l17 10q14 2 15 11H20Z',
    'M18 187h50v6H18ZM30 187q12-20 24 0h-6q-6-10-12 0Z']
  const card = (x, i) => rect(x, 144, 86, 64, '#e9eaf0') +
    `<path transform="translate(${x})" d="${shapes[deep ? 0 : i]}" fill="${edge}"/>`
  return state(deep ? 'Deep page' : 'One level up', deep
    ? 'A trail reading Home, Shoes, Boots shows that the Boots page sits two levels below Home.'
    : 'The trail now ends at Shoes, one level higher, and the page shows a boot, a sneaker and a sandal.',
    frame('#f7dde7', trail + text(36, 130, deep ? 'Boots' : 'Shoes', 19, ink, 700) +
      [36, 137, 238].map(card).join('')))
}

function pagination(page) {
  const names = page === 2 ? ['Desk lamp', 'Wool blanket', 'Tea kettle'] : ['Wall clock', 'Plant pot', 'Door mat']
  const rows = names.map((name, i) => rect(36, 46 + i * 34, 20, 20, '#e4e5ed', 5) +
    text(68, 61 + i * 34, name, 15, sub) + bar(214, 52 + i * 34, 44) + line(`M36 ${73 + i * 34}H276`, '#e4e5ed', 1))
  const box = (x, words, on) => rect(x, 164, 40, 40, on ? purple : 'white', 10, on ? '' : `stroke="${edge}" stroke-width="1.500"`) +
    text(x + 20, 190.500, words, 18, on ? 'white' : ink, on ? 700 : 500, middle)
  const pager = box(48, '', false) + line('M72 177l-7 7 7 7') + [1, 2, 3, 4].map((n, i) => box(94 + i * 45, n, n === page)).join('') +
    box(272, '', false) + line('M288 177l7 7-7 7')
  return state(`Page ${page}`, page === 2
    ? 'Numbered buttons below a list show that page 2 is the current page.'
    : 'Page 3 is now marked and the list shows the next three items.',
    frame('#d8e9d2', rows.join('') + pager))
}

function toggle(on) {
  const paper = on ? '#202231' : 'white', words = on ? 'white' : ink, quiet = on ? '#4a4d63' : gray
  const card = rect(34, 48, 292, 80, on ? '#34374a' : '#eeeff4', 10) + bar(50, 66, 140, 10, quiet) +
    bar(50, 88, 250, 8, quiet) + bar(50, 106, 210, 8, quiet)
  const control = rect(192, 148, 118, 60, on ? '#8b6cf6' : '#737888', 30) + circle(on ? 280 : 222, 178, 24, 'white') +
    (on ? line('M270 178l7 7 13-14', purple, 4) : line('M214 170l16 16M230 170l-16 16', '#737888', 3.500))
  return state(on ? 'Switch on' : 'Switch off', on
    ? 'The Dark mode switch is on, its knob sits to the right, and the page has turned dark at once.'
    : 'The Dark mode switch is off, its knob sits to the left, and the page is light.',
    frame('#d5e4f7', card + text(36, 174, 'Dark mode', 21, words, 700) + text(36, 198, on ? 'On' : 'Off', 16, words) + control, paper,
      on ? '#6b6f85' : undefined))
}

function combobox(typed) {
  const names = typed ? ['Chile', 'China'] : ['Canada', 'Chile', 'China']
  const height = names.length * 32 + 8
  const field = text(56, 54, 'Country', 16, ink, 700) +
    rect(56, 62, 248, 42, 'white', 10, `stroke="${purple}" stroke-width="3.500"`) +
    (typed ? text(70, 90, 'Ch', 20, ink, 600) + line('M99 72v22', ink, 2)
      : line('M70 72v22', ink, 2) + text(78, 89, 'Type or choose', 16, sub)) +
    line('M273 88l9-9 9 9', ink, 3)
  const list = raised(56, 110, 248, height) +
    rect(56, 110, 248, height, 'none', 12, `stroke="${edge}" stroke-width="1.500"`) +
    names.map((name, i) => (i ? '' : rect(61, 115, 238, 30, tint, 7)) +
      text(72, 136 + i * 32, typed ? `<tspan font-weight="800" text-decoration="underline">Ch</tspan>${name.slice(2)}` : name, 18)).join('')
  return state(typed ? 'Typed Ch' : 'Open list', typed
    ? 'After typing “Ch” in the Country box, the list shows only Chile and China.'
    : 'A Country box you can type in has an open list of three countries below it.',
    frame('#d0ebe9', field + list))
}

function toast(shown) {
  const photo = rect(92, 48, 176, 96, '#dbe8f5') + circle(232, 72, 11, '#f3c969') +
    `<path d="M92 144l54-58 36 38 24-22 62 42Z" fill="#7fa38f"/>`
  const note = raised(92, 164, 176, 48, ink, 11) + circle(120, 188, 12, 'white') + line('M114 188l4 4 8-9', ink) +
    text(142, 194, 'Photo saved', 17, 'white', 600)
  return state(shown ? 'Just saved' : 'Moments later', shown
    ? 'A short message saying “Photo saved” floats at the bottom of the page.'
    : 'The message has gone away by itself and the photo page stays the same.',
    frame('#f9e3c4', photo + (shown ? note : '')))
}

function skeleton(loading) {
  const rows = [['Maya Chen', 'Lunch on Friday?', '#d9d0fb'], ['Omar Ali', 'The photos are ready', '#c9e8da'], ['Lena Park', 'See you at six', '#f8dcc0']]
    .map(([name, message, color], i) => {
      const y = 50 + i * 56
      return loading
        ? circle(58, y + 20, 20, '#d5d7e0') + bar(92, y + 5, 90 + i % 2 * 24, 13, '#d5d7e0') + bar(92, y + 27, 190 - i * 22, 11, '#e6e7ee')
        : circle(58, y + 20, 20, color) + text(58, y + 25.500, name[0], 16, ink, 700, middle) +
          text(92, y + 17, name, 16, ink, 700) + text(92, y + 38, message, 14, sub)
    })
  return state(loading ? 'Loading' : 'Loaded', loading
    ? 'Gray circles and bars stand in the places where three messages will appear.'
    : 'The names and messages have arrived in the same places as the gray shapes.',
    frame('#e4e2ea', rows.join('')))
}

function validation(wrong) {
  const color = wrong ? '#b3261e' : '#126c43'
  const mark = wrong
    ? `<path d="M48 130l10 18H38Z" fill="${color}"/>` + line('M48 137v4M48 144.500v.1', 'white', 2)
    : circle(48, 140, 10, color) + line('M43 140l4 4 7-8', 'white')
  return state(wrong ? 'With error' : 'Corrected', wrong
    ? 'A red outline, a warning triangle and a message right under the Email field say the address needs its ending.'
    : 'With “.com” added, the field shows a check mark and says the address looks right.',
    frame('#f5dcda', text(36, 64, 'Email', 17, ink, 700) +
      rect(36, 74, 288, 46, 'white', 10, `stroke="${color}" stroke-width="3.500"`) +
      text(50, 104, wrong ? 'maya@example' : 'maya@example.com', 19) + mark +
      text(64, 145.500, wrong ? 'Add the ending, like .com' : 'This address looks right', 16, color, 700) +
      button(36, 168, 128, 'Sign up', true, 38)))
}

export const uiParts = {
  'modal-dialog': [modal(true), modal(false)],
  drawer: [drawer(true), drawer(false)],
  popover: [popover(true), popover(false)],
  tooltip: [tooltip(true), tooltip(false)],
  tabs: [tabs(0), tabs(1)],
  breadcrumbs: [crumbs(true), crumbs(false)],
  pagination: [pagination(2), pagination(3)],
  switch: [toggle(false), toggle(true)],
  combobox: [combobox(false), combobox(true)],
  toast: [toast(true), toast(false)],
  'skeleton-screen': [skeleton(true), skeleton(false)],
  'inline-validation': [validation(true), validation(false)]
}
