// Shared landscape. The lighthouse stays fixed in both exercises.
const coast = `
  <rect width="360" height="240" fill="#a6dada"/>
  <circle cx="85" cy="53" r="25" fill="#fff1be"/>
  <path d="M0 125H360V240H0" fill="#438d9e"/>
  <path d="M0 151h87m-65 9h43m199-11h96m-67 9h29" fill="none" stroke="#99d7d8" stroke-width="3"/>
  <path d="M0 181L154 152L229 129L282 163L360 178V240H0" fill="#286365"/>
  <path d="M0 190L145 160L221 137L274 169L360 190V240H0" fill="#74a977"/>
  <path d="M196 141L207 62H229L241 141Z" fill="#fff8dd"/>
  <path d="M200 114H237L234 95H203Z M205 78H231L229 62H207Z" fill="#df543e"/>
  <path d="M203 59H233V64H203ZM207 40H229V59H207Z M202 40L218 28L234 40ZM213 141V127Q218 120 223 127V141Z" fill="#193c50"/>
  <path d="M211 44H225V56H211Z" fill="#ffcd67"/>`

const birds = [[25,70],[41,99],[63,85],[114,108],[143,57],[160,85],[157,32],
               [125,23],[265,78],[301,102],[328,65],[278,40],[156,109],[329,110]]
  .map(([x,y]) => `<path class="bird" d="M${x} ${y}q8 -3 12 5q5 -9 13 -6" fill="none" stroke="#224b55" stroke-width="3"/>`).join('')

function path(x,y) {
  return coast + `<path d="M68 240L${x-5} ${y}h10L167 240" fill="#efd3a4" stroke="#415e50" stroke-width="3"/>`
}

export const attention = {
  'negative-space': [
    {label:'Open sky',description:'A wide stretch of quiet sky surrounds the striped tower.',svg:coast},
    {label:'Busy sky',description:'Birds break up the open area around the same tower.',svg:coast + birds}
  ],
  'leading-lines': [
    {label:'Toward tower',description:'The two edges of the path point toward the lighthouse door.',svg:path(218,142)},
    {label:'Away from tower',description:'The path starts in the same place but now leads to the left shore.',svg:path(47,183)}
  ]
}
