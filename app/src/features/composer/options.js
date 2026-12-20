// Explicit coastal prompt groups and fixed Canvas effect codes.
export const options=[
 {group:'shot-size',choices:{'close-up':0,'medium-shot':1,'full-shot':2,'wide-shot':3}},
 {group:'camera-angle',choices:{'low-angle':4,'eye-level':5,'high-angle':6}},
 {group:'lighting',choices:{'soft-daylight':7,'golden-hour':8,backlighting:9}},
 {group:'rendering-style',choices:{photorealism:10,watercolor:11,'pixel-art':12,'low-poly-3d':13}}
]
export const slot=new Map(options.flatMap(({choices},i)=>Object.keys(choices).map(id=>[id,i])))
