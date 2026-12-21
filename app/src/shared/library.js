import catalog from '../../../knowledge/domains/image-composition/catalog.json' with {type:'json'}

import ui from '../../../knowledge/domains/ui-ux/catalog.json' with {type:'json'}

export const domains = [
  {id:'image-composition', title:'Image composition', groups:catalog,
   lead:'Explore how framing, perspective, light and style change a scene.'},
  {id:'ui-ux', title:'UI/UX', groups:ui,
   lead:'Compare how color affects the readability and meaning of a file status.'}
]
export const groups = domains.flatMap(domain => domain.groups)
export const byId=new Map(groups.flatMap(group=>group.concepts.map(x=>[x.id,x])))
export const groupOf=new Map(groups.flatMap(group=>group.concepts.map(x=>[x.id,group])))

// Frozen storage format used before stable IDs. Never derive this from display order.
const legacyIds=[
 'close-up','medium-shot','full-shot','wide-shot','low-angle','eye-level','high-angle',
 'soft-daylight','golden-hour','backlighting','photorealism','watercolor','pixel-art','low-poly-3d'
]
export function savedIds(values){
 if(!Array.isArray(values))return new Set()
 return new Set(values.map(v=>Number.isInteger(v)?legacyIds[v]:v).filter(id=>byId.has(id)))
}
