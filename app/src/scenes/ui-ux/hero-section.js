import {PU,INK,EDGE,GRAY,rect,prog,inout,out,stage,bar,bold,mid,line,arrow,text,dot,lerp,n} from './_shared.js'
// A huge opening band fills the screen, then scrolls away completely.
const FADE=300, GO=1300, D=2000, DIST=188
const loaf=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-48 20q-8-52 48-52t48 52q-48 12-96 0Z" fill="#c87a2c" stroke="#7a4310" stroke-width="3"/>${line('M-24-20l10 16M0-26l10 18M24-20l8 14','#ffe0a8',6)}</g>`
const band=o=>rect(16,32,356,164,0,'#ffdf9e')+loaf(306,122,1.15)+loaf(296,172,.7)
  +`<g opacity="${n(o)}">`+bold(32,80,'Fresh bread',33)+bold(32,118,'every day',33)
  +rect(32,138,132,40,9,PU)+bold(98,164,'Order now',18,'#fff',mid)+'</g>'
const card=(x,y,c)=>rect(x,y,104,70,8,'#fff',`stroke="${EDGE}" stroke-width="2"`)+rect(x+9,y+9,86,28,5,c)+bar(x+9,y+45,70,7)+bar(x+9,y+58,48,7)
const below=()=>card(26,206,'#f2c4b4')+card(142,206,'#bfe0c8')+card(258,206,'#c6d6f5')
  +bar(26,294,190,10,INK)+bar(26,316,330,8)+bar(26,332,300,8)+bar(26,348,320,8)+bar(26,364,200,8)
function view(t){
  const rest=t===null
  const o=rest?1:out(prog(t,0,FADE)), y=rest?0:DIST*inout(prog(t,GO,D)), moving=!rest&&t>=GO&&t<GO+D
  let s=stage('#dbe8f7')
  s+=`<svg x="16" y="32" width="368" height="204" viewBox="16 32 368 204"><g data-page transform="translate(0 ${n(-y)})">`+band(o)+below()+'</g></svg>'
  // browser strip and scrollbar stay
  s+=dot(30,23,3.5,EDGE)+dot(42,23,3.5,EDGE)+dot(54,23,3.5,EDGE)+line('M16 32H384','#c9ccd8',2)
  s+=rect(373,34,8,198,4,'#eceef3')+rect(373,n(36+y*.5),8,70,4,moving?PU:EDGE)
  return s
}
export default {
  end: 4100,
  draw: t => view(t)+(t===null?dot(344,66,23,'#fff')+arrow(344,80,344,52,PU,7):''),
  frames: [[700,'Big opening band'],[2100,'Scroll down'],[2600,'Whole band leaves'],[4100,'Small content now']],
  label: 'A large bakery band with a headline, bread picture and one button fills the screen, then the page scrolls and the whole band leaves while smaller content takes its place.'
}
