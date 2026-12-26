import {PU,INK,rect,prog,out,inout,path,stage,text,bar,bold,mid,line,arrow,dot,n} from './_shared.js'
// A finger drags the middle row left: two buttons that were behind it show. Then it slides back.
const DOWN=700, DRAG=800, D=600, BACK=3200, FAR=140
const SKIN='#f2b48c'
const finger=(x,y,down)=>`<g data-finger transform="translate(${n(x)} ${n(y)}) rotate(-32) scale(${down?.92:1})">${rect(-13,-12,26,66,13,SKIN,`stroke="${INK}" stroke-width="2.5"`)}${rect(-7,-7,14,16,7,'#fbe0cf')}</g>`
const row=(y,name,color,extra='')=>rect(68,y,264,62,0,'#fff',extra)+dot(96,y+31,15,color)+bold(120,y+28,name,19)+bar(120,y+40,name==='Sam'?176:90,8)+text(318,y+28,'9:41',16,'#5d6478','text-anchor="end" font-weight="650"')+line(`M68 ${y+62}h264`,'#c9ccd8',2)
const under=y=>rect(192,y,70,62,0,'#5d6478')+rect(262,y,70,62,0,'#d9363e')
  +line(`M215 ${y+14}h24v7h-24zM218 ${y+21}v12h18V${y+21}M223 ${y+26}h8`,'#fff',2.5)+bold(227,y+53,'Archive',15,'#fff',mid)
  +line(`M286 ${y+17}h22M292 ${y+17}v-4h10v4M289 ${y+17}l2 18h12l2-18`,'#fff',2.5)+bold(297,y+53,'Delete',15,'#fff',mid)
function view(t){
  const rest=t===null
  const x=rest?FAR:FAR*(inout(prog(t,DRAG,D))-out(prog(t,BACK,300)))
  let s=stage('#dbe8f7','#dbe8f7')+rect(62,8,276,250,28,INK)+rect(68,14,264,244,22,'#fff')
  s+=bold(86,45,'Mail',22)+line('M68 56h264','#c9ccd8',2)
  s+=under(118)
  s+=`<svg x="68" y="118" width="264" height="63" viewBox="68 118 264 63"><g data-row transform="translate(${n(-x)} 0)">${row(118,'Sam','#4d9c78')}${line('M332 118v62',INK,3)}</g></svg>`
  s+=row(56,'Mia','#e58a6c')+row(180,'Ana','#5b86d6')
  return s
}
export default {
  end: 4000,
  draw(t){
    if(t===null)return view(t)+arrow(352,104,212,104,PU,7)+finger(172,152,false)
    let s=view(t)
    const [x,y]=path(t,[[0,340,240],[DOWN,296,149],[DRAG,296,149],[DRAG+D,296-FAR,149],[1800,296-FAR,149],[2500,370,240]])
    const down=t>=DOWN&&t<DRAG+D+100
    if(down){
      if(x<290)s+=line(`M${n(x+22)} ${n(y)}H296`,PU,8,'opacity=".5"')
      s+=dot(x,y,20,'none',`stroke="${PU}" stroke-width="4"`)
    }
    return s+(t<2500?finger(x,y,down):'')
  },
  frames: [[750,'Finger on row'],[1100,'Drag it left'],[2600,'Hidden buttons show'],[4000,'Row slides back']],
  label: 'On a phone, a finger drags the middle mail row to the left and uncovers Archive and Delete buttons that were behind it, then the row slides back.'
}
