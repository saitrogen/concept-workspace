import {PU,INK,rect,prog,out,inout,path,stage,bar,bold,mid,line,arrow,dot,n,finger} from './_shared.js'
// A finger drags the middle row left: two buttons that were behind it show. Then the finger drags it back.
const DOWN=700, DRAG=800, D=600, BACK=2900, FAR=140
// The last name sits far enough right to stay in view when the row is open.
const row=(y,first,last,color)=>rect(68,y,264,62,0,'#fff')+dot(96,y+31,15,color)+bold(120,y+28,first,19,INK,first==='Grandma'?'textLength="92" lengthAdjust="spacingAndGlyphs"':'')+bold(218,y+28,last,19)+bar(120,y+40,first==='Grandma'?176:90,8)+line(`M68 ${y+62}h264`,'#c9ccd8',2)
const under=y=>rect(192,y,70,62,0,'#5d6478')+rect(262,y,70,62,0,'#d9363e')
  +line(`M215 ${y+14}h24v7h-24zM218 ${y+21}v12h18V${y+21}M223 ${y+26}h8`,'#fff',2.5)+bold(227,y+53,'Archive',15,'#fff',mid)
  +line(`M286 ${y+17}h22M292 ${y+17}v-4h10v4M289 ${y+17}l2 18h12l2-18`,'#fff',2.5)+bold(297,y+53,'Delete',15,'#fff',mid)
function view(t){
  const rest=t===null
  const x=rest?FAR:FAR*(inout(prog(t,DRAG,D))-inout(prog(t,BACK,D)))
  let s=stage('#dbe8f7','#dbe8f7')+rect(62,8,276,250,28,INK)+rect(68,14,264,244,22,'#fff')
  s+=bold(86,45,'Mail',22)+line('M68 56h264','#c9ccd8',2)
  s+=under(118)
  s+=`<svg x="68" y="118" width="264" height="63" viewBox="68 118 264 63"><g data-row transform="translate(${n(-x)} 0)">${row(118,'Grandma','Rose','#4d9c78')}${line('M332 118v62',INK,3)}</g></svg>`
  s+=row(56,'Running Club','','#e58a6c')+row(180,'Library Desk','','#5b86d6')
  return s
}
export default {
  end: 4000,
  draw(t){
    if(t===null)return view(t)+arrow(164,172,88,172,PU,5)+finger(172,152,false)
    let s=view(t)
    const [x,y]=path(t,[[0,340,240],[DOWN,296,149],[DRAG,296,149],[DRAG+D,296-FAR,149],[1800,296-FAR,149],[2250,440,300],[2650,440,300],[BACK-100,296-FAR,149],[BACK,296-FAR,149],[BACK+D,296,149],[3650,296,149],[3950,370,240]])
    const pull=t>=DOWN&&t<DRAG+D+100, push=t>=BACK-100&&t<BACK+D+100, down=pull||push
    if(down){
      if(pull&&x<290)s+=line(`M${n(x+22)} ${n(y)}H296`,PU,8,'opacity=".5"')
      if(push&&x>162)s+=line(`M${n(x-22)} ${n(y)}H${296-FAR}`,PU,8,'opacity=".5"')
      s+=dot(x,y,20,'none',`stroke="${PU}" stroke-width="4"`)
    }
    return s+(t<3950?finger(x,y,down):'')
  },
  frames: [[750,'Finger on row'],[1100,'Drag it left'],[2600,'Hidden buttons show'],[3200,'Swipe it back']],
  label: 'On a phone, a finger drags the middle mail row to the left and uncovers Archive and Delete buttons that were behind it, then drags the row back.'
}
