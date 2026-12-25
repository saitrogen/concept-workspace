// Sheet panels are fixed by the artwork. Catalog order is independent.
export const symbols={'accessible-color':'brush',arrangement:'grid',depth:'layers','shot-size':'frame','camera-angle':'camera',lighting:'sun','rendering-style':'brush'}
// Tools belong to one area. An area without tools shows its concepts only.
export const tools=new Map([['image-composition',[{id:'compose',title:'Composer'},{id:'studio',title:'3D studio'}]]])
const sheets={
 shots:['close-up','medium-shot','full-shot','wide-shot'],
 angles:['low-angle','eye-level','high-angle'],
 light:['soft-daylight','golden-hour','backlighting'],
 styles:['photorealism','watercolor','pixel-art','low-poly-3d']
}
export const panels=new Map(Object.entries(sheets).flatMap(([sheet,ids])=>
 ids.map((id,panel)=>[id,{sheet,panel}])))
export const studies=new Map([
 ['rule-of-thirds','Robot on the right third of a gridded alpine scene'],
 ['side-lighting','Light from the right casts the robot’s shadow to the left'],
 ['relative-size','The robot farther from the camera, with more of the lake in view']
])
