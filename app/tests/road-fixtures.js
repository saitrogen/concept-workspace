// Two whole entries as the road makes them, written from specs/015-road.md and the record and scene rules.
const scene = (name, words, label) => `import {PU,INK,GRAY,bar,bold,prog,out,stage,n} from './_shared.js'
// ${name}: the picture fills or opens once, then rests.
const END=2400
function view(t){
  const p=t===null?.6:out(prog(t,300,1800))
  return stage('#dbe8f7')+bold(56,82,${JSON.stringify(words)},22,INK)+bar(56,120,288,20,GRAY)+bar(56,120,n(20+268*p),20,PU)
    +bar(56,168,200,10,GRAY)+bar(56,192,150,10,GRAY)
}
export default {
  end: END,
  draw: view,
  frames: [[0,'Task starts'],[700,'It moves'],[1500,'Nearly there'],[END,'Done']],
  label: ${JSON.stringify(label)}
}
`

const contract = (fields) => ({confusedWith:[], facts:[], ...fields})

export const fixtures = {
  // Goes into a category that exists.
  'progress-bar': {
    contract: contract({
      id:'progress-bar', name:'Progress bar', area:'ui-ux', category:'feedback', place:4,
      meaning:'A strip that fills from empty to full to show how much of a task is done.',
      shows:'The task has a known size and the filled part grows with the real work.',
      moves:'The filled part of the strip.', fixed:'The place and length of the strip.',
      facts:['500 ms'], confusedWith:['skeleton-screen'],
      worker:'Add an honest progress bar to a task of known size.',
      sources:['https://example.com/road-fixture/progress-bar']
    }),
    source:{id:'road-fixture-progress', publisher:'Road Fixture Press'},
    record: {
      aliases:['progress indicator'],
      glance:'A strip fills as the job gets done.',
      words:{
        text:'Show a progress bar (also called a progress indicator) while {task}: a strip fills from left to right to match the real amount done, updates every 500 ms and never moves backward. If reduced motion is on, change the fill in steps without sliding.',
        choices:{task:['a file uploads','an update installs','[the task]']}
      },
      everyday:['the line that fills up while a file uploads','a strip that shows how much is left to download'],
      use:{detail:'Use it when the size of the work is known.', note:'A strip that jumps or stalls makes people doubt that the work goes on.'},
      why:'A progress bar says how much work is done. A skeleton screen only shows the shape of what will arrive.'
    },
    checks: {
      id:'progress-bar',
      finds:['a bar that fills as my files copy across',
        'the upload line creeping from left to right until it is full',
        'a thin meter telling me how far along my download is'],
      newcomer:{must:['Something is being done and the filled part shows how much'], mustNot:['That the person drags it to set a value']},
      worker:{must:['The fill follows the real amount done'], mustNot:['A fill that moves backward']}
    },
    scene: scene('Progress bar', 'Uploading', 'A strip fills from left to right while a file uploads, then rests full.')
  },
  // Goes into a category that is only planned.
  accordion: {
    contract: contract({
      id:'accordion', name:'Accordion', area:'ui-ux', category:'layout', place:1,
      meaning:'A stack of headings that each open and close their own section in place.',
      shows:'Pressing a heading opens its section and pushes the others down on the same page.',
      moves:'The opened section and the headings below it.', fixed:'The page and the order of the headings.',
      facts:['300 ms'], confusedWith:['tabs'],
      worker:'Turn a long list of questions into sections that open in place.',
      sources:['https://example.com/road-fixture/accordion']
    }),
    source:{id:'road-fixture-accordion', publisher:'Road Fixture Press'},
    record: {
      aliases:['collapsible sections'],
      glance:'Press a heading and its answer unfolds below.',
      words:{
        text:'Build an accordion (also called collapsible sections) for {content}: each heading is a button that opens its section in place in 300 ms and closes it on a second press, several may stay open, and the keyboard reaches every heading. If reduced motion is on, open and close without sliding.',
        choices:{content:['common questions','product details','[the content]']}
      },
      everyday:['questions that unfold their answers when pressed','a stack of titles that each expand and fold away'],
      use:{detail:'Use it when people need only a few of many sections.', note:'Hidden text is easy to miss, so keep what everyone needs in the open.'},
      why:'An accordion can show several sections at once under their headings. Tabs show one panel at a time behind a row of labels.'
    },
    checks: {
      id:'accordion',
      finds:['a list of questions where clicking one unfolds its answer underneath',
        'sections stacked on top of each other that expand and collapse',
        'click a heading and the text below it drops open'],
      newcomer:{must:['A heading opens more text in the same place'], mustNot:['That it opens a new page']},
      worker:{must:['Headings work with the keyboard'], mustNot:['Opening a section in a dialog']}
    },
    scene: scene('Accordion', 'Delivery times', 'A heading is pressed and its section opens below it.')
  }
}

export const today = '2026-12-26'

export function recordFor(id, sourceId) {
  const {contract:c, record:r} = fixtures[id]
  return {
    id, name:c.name, aliases:r.aliases, glance:r.glance, meaning:c.meaning, words:r.words, everyday:r.everyday,
    uses:[{area:c.area, category:c.category, place:c.place, detail:r.use.detail, note:r.use.note}],
    links:c.confusedWith.map(to => ({type:'confused-with', to, why:r.why})),
    sources:[{source:sourceId, cited:c.name+' reference', accessed:today}],
    stage:'candidate'
  }
}
