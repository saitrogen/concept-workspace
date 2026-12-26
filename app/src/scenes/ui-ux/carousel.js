import {PU,INK,EDGE,GRAY,rect,prog,inout,out,stage,bar,mid,line,hand,dot,n} from './_shared.js'
// Press the right arrow: the beach leaves to the left and the mountain comes into the same frame.
const PRESS=900, MOVE=1050, D=300
const X=56, Y=50, W=288, H=146
const beach=x=>`<g transform="translate(${n(x)} 0)">`+rect(0,0,W,H,0,'#9fd8f2')+dot(218,36,20,'#ffd34d')
  +rect(0,76,W,30,0,'#2b8cc4')+`<path d="M0 100q72-14 144 0t144 0V146H0Z" fill="#f2cf8b"/>`
  +`<path d="M62 122L86 56" stroke="${INK}" stroke-width="5"/><path d="M40 76q46-52 94 0Z" fill="#e2553f"/></g>`
const mountain=x=>`<g transform="translate(${n(x)} 0)">`+rect(0,0,W,H,0,'#d9d2fb')
  +`<path d="M10 146L108 34l98 112Z" fill="#4d5b7c"/><path d="M84 62l24-28 25 29-15-7-10 10-10-10Z" fill="#fff"/>`
  +`<path d="M126 146l78-86 84 86Z" fill="#2f7d5b"/>`+rect(0,132,W,14,0,'#245f46')+'</g>'
const arrowButton=(cx,dir,on)=>dot(cx,123,21,on?PU:'#fff',`stroke="${INK}" stroke-width="3"`)
  +line(`M${cx-4*dir} 113l${10*dir} 10 ${-10*dir} 10`,on?'#fff':INK,4.5)
function view(t){
  const rest=t===null
  const p=rest?0:inout(prog(t,MOVE,D)), on=!rest&&t>=PRESS&&t<PRESS+250
  let s=stage('#f9e3c4')+bar(56,28,130,11,INK)+bar(56,214,54,9)+bar(290,214,54,9)
  s+=`<svg data-frame x="${X}" y="${Y}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`+beach(-W*p)+mountain(W*(1-p))+'</svg>'
  s+=rect(X,Y,W,H,3,'none',`stroke="${INK}" stroke-width="4"`)
  s+=arrowButton(X+27,-1,false)+arrowButton(X+W-27,1,on||rest)
  const second=rest?0:prog(t,MOVE,D)>=.5?1:0
  for(let i=0;i<3;i++)s+=dot(174+i*26,218,8,i===second?PU:'#fff',`stroke="${i===second?PU:EDGE}" stroke-width="3"`)
  return s
}
// At rest, the next picture waits outside the frame.
const waiting=`<svg x="352" y="${Y}" width="32" height="${H}" viewBox="0 0 32 ${H}" opacity=".6">`+mountain(-78)+'</svg>'
  +rect(352,Y,40,H,3,'none',`stroke="${PU}" stroke-width="3" stroke-dasharray="7 5"`)
export default {
  end: 2800,
  draw: t => view(t)+(t===null?waiting+hand(0,[[0,321,128]]):hand(t,[[0,210,232],[750,317,123],[1600,317,123],[2500,370,190]],[PRESS])),
  frames: [[500,'One picture shows'],[960,'Press the arrow'],[1200,'Next slides in'],[2800,'Same frame, new']],
  label: 'Pressing the right arrow slides the beach photo out to the left and a mountain photo into the same frame, and the filled dot moves from first to second.'
}
