// Generated from knowledge/ by scripts/knowledge.js. Edit the records there, then run npm run knowledge.
import library from '../generated/library.json' with {type:'json'}

// Every area follows the same path: area, category, concept. An area without concepts is planned.
export const domains = library
export const groups = domains.flatMap(domain => domain.groups)
// One meaning can have a use in several areas. The first use is the default.
export const usesOf=new Map()
for(const area of domains)for(const group of area.groups)for(const concept of group.concepts){
 usesOf.set(concept.id,[...usesOf.get(concept.id)||[],{area,group,concept}])
}
const first=key=>new Map([...usesOf].map(([id,[use]])=>[id,use[key]]))
export const byId=first('concept'), groupOf=first('group'), domainOf=first('area')

// Frozen storage format used before stable IDs. Never derive this from display order.
const legacyIds=[
 'close-up','medium-shot','full-shot','wide-shot','low-angle','eye-level','high-angle',
 'soft-daylight','golden-hour','backlighting','photorealism','watercolor','pixel-art','low-poly-3d'
]
export function savedIds(values){
 if(!Array.isArray(values))return new Set()
 return new Set(values.map(v=>Number.isInteger(v)?legacyIds[v]:v).filter(id=>byId.has(id)))
}
