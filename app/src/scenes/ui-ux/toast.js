import {PU,INK,rect,prog,out,lerp,stage,bar,bold,mid,line,hand,pressed,arrow,text,dot,n} from './_shared.js'
// Press Save, a short note slides up, stays 3 s, leaves by itself.
const PRESS=500, IN=600, HOLD=3000, GONE=IN+300+HOLD
function view(t){
  const rest=t===null
  const inP=rest?1:out(prog(t,IN,300)), outP=rest?0:prog(t,GONE,300), left=rest?.55:1-prog(t,IN+300,HOLD)
  let s=stage('#f9e3c4')+rect(36,30,328,102,10,'#dbe8f7')+dot(324,58,14,'#f4c96b')+`<path d="M48 132l96-78 58 46 42-28 90 60Z" fill="#7fa08a"/>`
  s+=rect(36,142,84,32,9,!rest&&pressed(t,PRESS)?'#4f2ec8':PU)+bold(78,164,'Save',16,'#fff',mid)
  const o=inP*(1-outP)
  if(o>0){
    s+=`<g data-toast opacity="${n(o)}" transform="translate(0 ${n((1-inP)*56+outP*30)})">`+rect(58,178,284,50,13,INK)
    s+=dot(88,201,13,'#fff')+line('M82 201l4.5 4.5 8-9',INK,3)+bold(114,208,'Photo saved',21,'#fff')
    s+=rect(72,219,n(256*left),4,2.5,'#a78bfa')+'</g>'
  }
  return s
}
export default {
  end: GONE+300,
  draw: t => view(t)+(t===null?bold(340,164,'gone in 3 s',17,PU,'text-anchor="end"'):hand(t,[[0,240,90],[420,90,156],[1000,90,156],[1700,250,100]],[PRESS])),
  frames: [[450,'You press Save'],[720,'Note slides up'],[2400,'Stays, page works'],[GONE+300,'Leaves by itself']],
  label: 'After Save is pressed, a short Photo saved note slides up at the bottom, waits three seconds and leaves by itself.'
}
