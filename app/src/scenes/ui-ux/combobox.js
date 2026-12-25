import {PU,INK,SOFT,rect,prog,out,lerp,stage,raised,bar,bold,mid,line,hand,arrow,text,EDGE,QUIET,n} from './_shared.js'
// Click the field, type two letters, the list shrinks, pick one.
const CLICK=500, C=1300, H=1900, PICK=2800
const all=['Canada','Chile','China','Egypt']
function view(t){
  const rest=t===null
  const typed=rest?'Ch':t<C?'':t<H?'C':'Ch'
  const done=!rest&&t>=PICK+80
  const open=rest?1:out(prog(t,CLICK+40,160))*(done?0:1)
  const keep=w=>w.startsWith(typed)
  // Each row folds away when it stops matching.
  const h=w=>rest?(keep(w)?1:0):w==='Egypt'?1-out(prog(t,C,200)):w==='Canada'?1-out(prog(t,H,200)):1
  let s=stage('#d0ebe9')+bold(56,42,'Country',18)
  s+=rect(56,52,288,50,11,'#fff',`stroke="${open||done?PU:EDGE}" stroke-width="${open?4:2.5}"`)
  const value=done?'Chile':typed
  const caret=open>0?`<tspan fill="${PU}" font-weight="400">|</tspan>`:''
  if(value)s+=bold(72,85,value+caret,24)
  else s+=text(72,84,caret+'Type or choose',18,QUIET)
  s+=line(open>0?'M308 82l10-10 10 10':'M308 72l10 10 10-10',INK,3.5)
  if(open>0){
    const rows=all.map(w=>[w,h(w)]).filter(r=>r[1]>0)
    const H1=rest?47:30, size=rest?26:19
    const height=rows.reduce((a,r)=>a+H1*r[1],0)+10
    s+=`<g opacity="${n(open)}">`+raised(56,110,288,n(height),'#fff',12,`stroke="${EDGE}" stroke-width="2"`)
    let y=115
    const hi=!rest&&t>=2600
    for(const [w,k] of rows){
      if((hi||rest)&&w==='Chile')s+=rect(62,n(y),276,H1-1,8,'#d9d0fb')
      const lit=typed&&w.startsWith(typed)
      s+=`<g opacity="${n(k)}">`+text(72,n(y+(rest?32:21)),lit?`<tspan font-weight="850" fill="${PU}" text-decoration="underline">${typed}</tspan>${w.slice(typed.length)}`:w,size)+'</g>'
      y+=H1*k
    }
    s+='</g>'
  }
  return s
}
export default {
  end: 3400,
  draw: t => view(t)+(t===null?hand(0,[[0,288,160]]):hand(t,[[0,330,220],[420,220,78],[900,220,78],[1200,330,210],[2300,330,210],[2700,150,130],[3000,150,130],[3400,260,190]],[CLICK,PICK])),
  frames: [[750,'Field opens list'],[1600,'Type C'],[2250,'Ch: two left'],[3400,'Pick one']],
  label: 'Letters typed into a Country field shrink the list of choices underneath, and one is picked.'
}
