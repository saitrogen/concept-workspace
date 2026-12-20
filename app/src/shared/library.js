import catalog from '../../../knowledge/domains/image-composition/catalog.json' with {type:'json'}

export const groups=catalog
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
