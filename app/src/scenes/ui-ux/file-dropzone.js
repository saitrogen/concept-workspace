import {PU,INK,SOFT,GRAY,EDGE,rect,prog,inout,path,stage,bar,bold,mid,line,hand,cursor,arrow,dot,n} from './_shared.js'
// A file comes from outside the page, the box lights up, the file is listed and uploads.
const GRAB=500, GO=750, MOVE=1500, DROP=2500, FILL=2750
// The page starts at x=88; everything left of it is the person's own computer.
const doc=(x,y,s=1,a='')=>`<g transform="translate(${n(x)} ${n(y)}) scale(${n(s)})" ${a}>`
  +`<path d="M0 0h34l16 16v48H0Z" fill="#ffd166" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`
  +`<path d="M34 0v16h16" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`
  +line('M10 30h30M10 41h30M10 52h18',INK,4)+'</g>'
// The dragged file carries its name, so the listed row is clearly the same file.
const file=(x,y,a='')=>`<g ${a}>${doc(x,y,1,'data-file')}${rect(n(x-16),n(y+67),82,21,8,'#fff',`stroke="${INK}" stroke-width="2"`)}${bold(n(x+25),n(y+82.5),'report.pdf',14.5,INK,mid)}</g>`
const page=()=>rect(0,0,400,250,0,'#4d5b8c')+rect(88,12,300,226,14,'#fff')
function zone(lit){
  return rect(104,24,268,140,14,lit?'#d9d0fc':'#f6f5fb',`data-box stroke="${lit?PU:EDGE}" stroke-width="${lit?6:3.5}"${lit?'':' stroke-dasharray="11 8"'}`)
    +bold(238,139,'Drop files here',25,INK,mid)+bold(238,158,'or choose a file',18,PU,mid)
}
function row(name,p){
  return `<g data-row>`+rect(104,174,268,52,11,'#eef0f5')+doc(115,182,.56)
    +bold(154,199,name,19)+bar(154,208,206,10,GRAY)+rect(154,208,n(206*p),10,5,PU,'data-progress')+'</g>'
}
export default {
  end: 4200,
  draw(t){
    if(t===null)return page()+zone(false)+row('report.pdf',.6)
      +file(18,92)+arrow(74,100,136,70,PU,7)
    const [x,y]=path(t,[[GO,18,92],[GO+MOVE,212,29]])
    const inside=x+25>104
    // The original stays on the computer. A pale copy travels.
    let s=page()+file(18,92)+zone(inside&&t<DROP)
    if(t>=DROP+60)s+=row('report.pdf',inout(prog(t,FILL,1000)))
    const hx=n(x+30), hy=n(y+36)
    if(t<DROP){
      if(t>=GRAB)s+=file(x,y,'opacity=".75"')
      if(t>=GRAB)s+=dot(hx,hy,t<GRAB+300?n(8+22*prog(t,GRAB,300)):30,'none',`stroke="${inside?PU:'#fff'}" stroke-width="3.5"`)+cursor(hx,hy,true)
      else s+=hand(t,[[0,70,220],[450,48,128]])
    }else{
      // The file leaves the pointer and turns up as the named row below, without crossing the wording.
      const p=prog(t,DROP,200)
      if(p<1)s+=file(212,29,`opacity="${n(.75*(1-p))}"`)
      if(t<3000)s+=hand(t,[[DROP,242,65]],[DROP])
    }
    return s
  },
  frames: [[600,'Grab a file outside'],[1900,'The box lights up'],[2650,'Let go'],[4200,'It uploads']],
  label: 'A pointer drags a copy of the document report.pdf from outside the page onto a dashed box, the box lights up with a solid border, the file is let go and appears below as report.pdf with a bar that fills.'
}
