import {INK,rect,ramp,lerp,n,path,stroke,dot,show,at,say,edge} from './_shared.js'
const END=2400, X1=10+380/3, X2=10+760/3, Y1=10+230/3, Y2=10+460/3
function tower(x){
  return at(x,0,
    path('M-19 180L-12 100H12L19 180z','#fff',`stroke="${INK}" stroke-width="2.5"`)
    +path('M-17 158L-15.3 138H15.3L17 158z','#d6453d')+path('M-13.700 119L-12.500 106H12.500L13.700 119z','#d6453d')
    +rect(-5,164,10,16,4,INK)
    +rect(-17,95,34,7,2,INK)+rect(-10,78,20,17,2,'#ffd54a',`stroke="${INK}" stroke-width="2.5"`)
    +path('M-14 79Q0 56 14 79z',INK))
}
export default {
  end:END,
  draw(t){
    const rest=t===null; if(rest)t=END
    const x=lerp(200,X2,ramp(t,0,1500)), on=ramp(t,1500,400)
    // sky, sun and sea
    let s=rect(10,10,380,230,0,'#f6a15c')+rect(10,10,380,66,0,'#ee8660')+dot(80,160,26,'#ffe08a')+rect(10,172,380,68,0,'#35597a')
      +stroke('M30 196h44M96 214h52M44 228h30','#8fb4cc',3)
    // the cliff travels with the lighthouse and always reaches the right edge
    s+=path(`M${n(x-78)} 240L${n(x-52)} 208L${n(x-40)} 184L${n(x-26)} 178H${n(x+30)}L${n(x+52)} 186L390 182V240z`,'#3b2b34')
      +stroke(`M${n(x-26)} 179H${n(x+30)}L${n(x+52)} 187L388 183`,'#7b9a55',6)
    s+=tower(x)
    s+=stroke(`M${n(X1)} 10V240M${n(X2)} 10V240M10 ${n(Y1)}H390M10 ${n(Y2)}H390`,'#fff',2,'opacity=".85"')
    s+=show(on,stroke(`M${n(X2)} 12V55M${n(X2)} 180V238`,'#fff23d',6)+dot(X2,Y1,12,'none',`stroke="#fff23d" stroke-width="4"`)+dot(X2,Y1,5,'#fff23d')
      +say((X1+X2)/2,40,'right third',21,INK)+say((X1+X2)/2,62,'line',21,INK)+stroke(`M${n(X2-42)} 57L${n(X2-17)} 72`,INK,3.500)+path(`M${n(X2-10)} 76l-14-1 6-10z`,INK))
    return s+edge('#3b2b34','#fff')
  },
  frames:[[0,'Starts in center'],[750,'Moves right'],[1500,'On the line'],[END,'Rule of thirds']],
  label:'A lighthouse on a cliff moves from the center of a picture to the right vertical line of a three by three grid.'
}
