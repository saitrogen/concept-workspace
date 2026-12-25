import {PU,INK,rect,prog,out,stage,raised,bar,bold,mid,line,hand,pressed,EDGE,QUIET,text,n} from './_shared.js'
// Press Delete, the box arrives, a click outside it does nothing, Cancel closes it.
const OPEN=600, OUTSIDE=1600, CANCEL=2850
function view(t){
  const rest=t===null, p=rest?1:out(prog(t,OPEN+80,200))*(1-prog(t,CANCEL+100,180))
  const nudge=rest?0:Math.sin(prog(t,OUTSIDE,360)*Math.PI*4)*7
  let s=stage('#dcd6fa')+bar(36,32,110,14)+rect(36,58,156,112,10,'#e3e5ee')+rect(208,58,156,112,10,'#e3e5ee')+bar(36,186,190)
  s+=rect(286,192,78,32,9,!rest&&pressed(t,OPEN)?'#4f2ec8':PU)+bold(325,213,'Delete',15,'#fff',mid)
  if(p>0){
    const k=.9+.1*p
    s+=rect(16,14,368,222,16,INK,`opacity="${n(.66*p)}"`)
    s+=`<g opacity="${n(p)}" transform="translate(${n(200+nudge)} 122) scale(${n(k)}) translate(-200 -122)">`
    s+=raised(76,54,248,138)+bold(200,93,'Delete photo?',23,INK,mid)+text(200,117,'Answer to go on',15,QUIET,mid)
    s+=rect(94,136,100,40,10,!rest&&pressed(t,CANCEL)?'#e3e5ee':'#fff',`stroke="${EDGE}" stroke-width="2"`)+bold(144,162,'Cancel',16,INK,mid)
    s+=rect(206,136,100,40,10,PU)+bold(256,162,'Delete',16,'#fff',mid)+'</g>'
  }
  return s
}
export default {
  end: 3400,
  draw: t => view(t)+(t===null?hand(0,[[0,34,128]])+'<circle cx="58" cy="170" r="15" fill="#b3261e" stroke="#fff" stroke-width="3"/><path d="M49 161l18 18" stroke="#fff" stroke-width="4"/>':hand(t,[[0,230,120],[500,330,208],[950,330,208],[1500,44,130],[2100,44,130],[2750,140,156],[3000,140,156],[3400,230,200]],[OPEN,OUTSIDE,CANCEL])),
  frames: [[450,'Press Delete'],[1150,'Box blocks page'],[1700,'Outside does nothing'],[3400,'Answered, page returns']],
  label: 'A question box appears over a darkened page, ignores a click outside it, and closes when Cancel is pressed.'
}
