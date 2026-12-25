import {PU,INK,rect,prog,inout,lerp,stage,bar,bold,mid,line,text,dot,arrow,n,QUIET} from './_shared.js'
// Only the gray of the words changes. The ratio is computed from the gray on screen.
const PALE=170, DARK=51
const ratio=g=>1.05/(((g/255+.055)/1.055)**2.4+.05)
const hex=g=>'#'+Math.round(g).toString(16).padStart(2,'0').repeat(3)
const num=g=>(Math.floor(ratio(g)*10)/10).toFixed(1)+':1'
const badge=(cx,y,g,size=22)=>{const ok=ratio(g)>=4.5,c=ok?'#126c43':'#b3261e'
  return rect(cx-66,y,132,38,19,c)+bold(cx,y+27,(ok?'✓ ':'✕ ')+num(g),size,'#fff',mid)}
function view(t){
  if(t===null){
    return stage('#dfe4fc')+bold(130,77,'Saved',38,hex(PALE),mid)+bold(130,177,'Saved',38,hex(DARK),mid)
      +badge(290,45,PALE)+badge(290,145,DARK)+line('M36 116H364','#c9ccda',2.5)+text(200,218,'normal-size text needs 4.5:1',17,QUIET,mid)
  }
  const g=Math.round(lerp(PALE,DARK,prog(t,500,2300)))
  const x=r=>48+304*(r-1)/12
  let s=stage('#dfe4fc')+bold(200,100,'Saved',62,hex(g),mid)+badge(200,128,g,23)
  s+=bar(48,192,304,10,'#e3e5ee')+rect(48,192,n(x(ratio(g))-48),10,5,ratio(g)>=4.5?'#126c43':'#b3261e')
  s+=line(`M${n(x(4.5))} 182v30`,INK,3)+bold(n(x(4.5)),230,'4.5:1 for normal text',15,INK,mid)
  return s
}
export default {
  end: 3200,
  draw: view,
  frames: [[0,'Too pale'],[1300,'Darker, still fails'],[1760,'Passes 4.5:1'],[3200,'Clear to read']],
  label: 'The same word darkens from pale gray while its contrast ratio counts up past the 4.5 to 1 minimum.'
}
