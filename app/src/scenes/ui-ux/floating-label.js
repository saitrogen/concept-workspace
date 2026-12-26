import {PU,INK,SOFT,EDGE,QUIET,rect,prog,out,lerp,pressed,stage,bar,bold,mid,line,hand,text,arrow,n} from './_shared.js'
// Click the box: the field name shrinks and rises, then an address is typed under it.
const CLICK=900, MOVE=CLICK+80, FIRST=1700, STEP=170, ADDRESS='sam@mail.com'
// p is 0 with the name in the middle and 1 with it at the top.
function box(y,p,typed,caret){
  return rect(36,y,328,96,14,'#fff',`data-box stroke="${p?PU:EDGE}" stroke-width="3.5"`)
    +text(58,n(lerp(y+62,y+33,p)),'Email',n(lerp(40,30,p)),p>.5?PU:QUIET,`data-label font-weight="750"`)
    +(typed?bold(58,y+76,typed,36):'')+(caret===null?'':rect(n(caret),y+45,3.5,38,1,PU))
}
function view(t){
  const p=out(prog(t,MOVE,200))
  const count=t<FIRST?0:Math.min(ADDRESS.length,Math.floor((t-FIRST)/STEP)+1)
  let s=stage('#f7dfe4')
  // later fields of the form stay where they are
  s+=box(68,p,ADDRESS.slice(0,count),p===1?58+[0,19,37,66,100,129,148,166,176,186,204,223,256][count]:null)
  s+=bar(36,192,328,14,'#e8e9f1')+bar(36,214,220,14,'#e8e9f1')
  return s
}
export default {
  end: FIRST+ADDRESS.length*STEP+700,
  draw(t){
    if(t===null)return stage('#f7dfe4')+`<g transform="translate(32 22) scale(.84)">${box(0,0,'',null)}</g>`
      +arrow(200,108,200,141,PU,8)+`<g transform="translate(32 146) scale(.84)">${box(0,1,ADDRESS,null)}</g>`
    return view(t)+(t<1800?hand(t,[[0,330,220],[800,240,132],[1300,240,132],[1800,390,250]],[CLICK]):'')
  },
  frames: [[500,'Name sits inside'],[950,'Click the box'],[1350,'Name moves up'],[FIRST+ADDRESS.length*STEP+700,'Name stays visible']],
  label: 'An empty box shows Email in its middle, a click makes the word shrink and rise to the top of the box, and an address is typed underneath while Email stays readable.'
}
