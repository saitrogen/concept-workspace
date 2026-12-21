// Two opaque sRGB grays on white. For neutral grays all linear channels are equal.
function contrast(gray, label) {
  const luminance = ((gray / 255 + 0.055) / 1.055) ** 2.4
  const ratio = 1.05 / (luminance + 0.05)
  const color = '#' + gray.toString(16).repeat(3)
  return {
    label,
    description: `“Upload complete” in ${color} on white has a ratio of ${ratio.toFixed(2)}:1. It ${ratio >= 4.5 ? 'meets' : 'falls below'} the ordinary text minimum.`,
    svg: `<rect width="360" height="240" fill="#dfe4fc"/>
      <rect x="36" y="39" width="288" height="162" rx="15" fill="white"/>
      <circle cx="180" cy="91" r="24" fill="#e3f5ee"/>
      <path d="M169 91l8 8 15-17" fill="none" stroke="#177456" stroke-linecap="round" stroke-width="4"/>
      <text text-anchor="middle" x="180" y="151" font-size="16" font-weight="400" fill="${color}">Upload complete</text>`
  }
}

function files(withLabels) {
  const row = (y, name, color, status) => `
    <g transform="translate(0 ${y})">
      <path d="M51 -14h14l8 8v20H51Z" fill="#e5e2ff"/>
      <path d="M65 -14v9h8" fill="none" stroke="#7766cd" stroke-width="2"/>
      <text x="84" y="6">${name}</text>
      <circle cx="219" r="7" fill="${color}"/>
      ${withLabels ? `<text x="234" y="6">${status}</text>` : ''}
    </g>`
  return {
    label: withLabels ? 'Add labels' : 'Dots only',
    description: withLabels
      ? 'Labels identify Sketch as ready and Cover as failed. The dots stay the same.'
      : 'A green dot beside Sketch and a red dot beside Cover are the only status cues.',
    svg: `<rect width="360" height="240" fill="#c9e8e2"/>
      <rect x="28" y="43" width="304" height="154" rx="14" fill="white"/>
      <path d="M48 120H312" stroke="#d8dce8"/>
      <g font-size="16" font-weight="500" fill="#20273d">
        ${row(83,'Sketch','#167653','Ready')}
        ${row(157,'Cover','#c53444','Failed')}
      </g>`
  }
}

export const uiColor = {
  'text-contrast': [contrast(153,'Light gray'), contrast(51,'Dark gray')],
  'use-of-color': [files(false), files(true)]
}
