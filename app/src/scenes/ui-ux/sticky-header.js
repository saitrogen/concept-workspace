import {PU,INK,EDGE,GRAY,rect,prog,stage,bar,bold,mid,line,arrow,dot,n} from './_shared.js'
// Scroll: the title leaves, the slim bar stops at the top edge, text passes under it.
const GO=800, D=3000, DIST=150, STOP=40, TOP=32, H=40
const text=()=>bold(32,142,'Rain is back',24)+bar(32,156,336,10)+bar(32,176,310,10)+bar(32,196,328,10)
  +rect(32,216,336,62,8,'#bfe0c8')+dot(70,236,12,'#f4c96b')+`<path d="M60 278l70-46 44 30 40-22 80 38Z" fill="#5c8f72"/>`
  +bar(32,292,320,10)+bar(32,312,336,10)+bar(32,332,250,10)+bar(32,352,300,10)+bar(32,372,330,10)
const header=(y,held)=>(held?rect(16,y+H,356,6,0,INK,'opacity=".18"'):'')+`<g data-header>`+rect(16,y,356,H,0,INK)
  +dot(40,y+20,11,'#a78bfa')+bar(70,y+15,52,10,'#fff')+bar(140,y+15,52,10,'#fff')+bar(210,y+15,52,10,'#fff')+'</g>'
function view(t){
  const rest=t===null
  const y=rest?90:DIST*prog(t,GO,D), at=n(TOP+STOP-Math.min(y,STOP)), held=y>=STOP, moving=!rest&&t>=GO&&t<GO+D
  let s=stage('#f9e3c4')
  s+=`<svg x="16" y="32" width="368" height="204" viewBox="16 32 368 204"><g transform="translate(0 ${n(-y)})">`
    +bold(32,60,'The Daily Post',22)+text()+'</g>'+header(at,held)+'</svg>'
  s+=dot(30,23,3.5,EDGE)+dot(42,23,3.5,EDGE)+dot(54,23,3.5,EDGE)+line('M16 32H384','#c9ccd8',2)
  s+=rect(373,34,8,198,4,'#eceef3')+rect(373,n(36+y*.6),8,70,4,moving?PU:EDGE)
  return s
}
// At rest: a pin on the bar, and an arrow showing the text going up under it.
const pin=dot(340,52,27,'#fff',`stroke="${PU}" stroke-width="4"`)
  +`<g transform="translate(340 50) rotate(35)">${rect(-10,-17,20,7,3,PU)}${rect(-6,-12,12,14,0,PU)}${rect(-12,0,24,7,3,PU)}${line('M0 8V20',PU,4)}</g>`
export default {
  end: 4400,
  draw: t => view(t)+(t===null?pin+dot(330,160,34,'#fff','opacity=".92"')+arrow(330,185,330,134,PU,8):''),
  frames: [[500,'Bar below title'],[1600,'Bar reaches top'],[2700,'Bar stays put'],[4400,'Text slides under']],
  label: 'As a news page scrolls, the title line leaves, the slim menu bar stops at the top edge and the text keeps moving and disappears behind it.'
}
