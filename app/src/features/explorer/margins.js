// The speaker is translated as a single group so each comparison keeps its scale.
const speaker = `<path d="M40 260 Q45 204 93 190 L116 181 L117 158 Q99 151 94 134 Q88 126 89 112 Q88 91 96 77 Q108 52 139 53 Q169 54 176 78 L177 96 L189 113 Q192 118 183 121 L177 123 L176 137 Q174 154 158 160 L158 183 L182 194 Q211 209 218 260Z" fill="#d59772"/><path d="M91 112 Q82 99 87 79 Q92 54 113 47 Q139 35 161 50 Q176 58 178 78 Q164 69 153 75 Q144 80 132 74 Q127 88 112 90 L110 110 Q102 103 98 112 Q94 119 101 126 L102 135 Q91 131 91 112Z" fill="#27383a"/><path d="M97 77 Q105 51 132 50 Q153 48 168 61" fill="none" stroke="#526463" stroke-width="4" stroke-linecap="round"/><path d="M158 103 Q163 100 169 102" fill="none" stroke="#4d3730" stroke-width="3" stroke-linecap="round"/><circle cx="165" cy="108" r="2.5" fill="#263736"/><path d="M169 137 Q164 141 157 138" fill="none" stroke="#965b4d" stroke-width="2" stroke-linecap="round"/><path d="M117 158 Q135 168 157 160" fill="none" stroke="#b87b61" stroke-width="3"/><path d="M40 260 Q45 206 95 190 L115 182 Q129 200 143 202 Q155 200 159 183 L183 194 Q211 209 218 260Z" fill="#355b59"/><path d="M115 183 L143 202 L125 217 L105 190 M159 184 L143 202 L158 218 L172 189" fill="#f2e4cc"/><path d="M143 202 L143 260" stroke="#a8c3b5" stroke-width="2"/><circle cx="151" cy="226" r="2" fill="#d8d0b9"/>`;
const background = `<rect width="360" height="240" fill="#e8d9c3"/><circle cx="295" cy="55" r="82" fill="#d4bca0" opacity=".45"/><path d="M0 205 Q113 176 222 205 T360 194 V240 H0Z" fill="#d2c3a9"/><path d="M0 218 Q112 198 222 217 T360 207" fill="none" stroke="#bda991" stroke-width="2" opacity=".6"/>`;
const scene = (x, y) => `${background}<g transform="translate(${x} ${y})">${speaker}</g>`;

export const margins = {
  headroom: [
    { label: 'More above', description: 'A right-facing interviewee sits lower in the frame, leaving more space above their head.', svg: scene(28, 13) },
    { label: 'Less above', description: 'The same interviewee sits higher in the frame, leaving less space above their head.', svg: scene(28, -17) },
  ],
  'speaking-room': [
    { label: 'More ahead', description: 'A right-facing interviewee sits toward the left, leaving more space in front of their face.', svg: scene(-18, 0) },
    { label: 'Less ahead', description: 'The same interviewee sits toward the right, leaving less space in front of their face.', svg: scene(87, 0) },
  ],
};
