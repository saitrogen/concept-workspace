import {PU,INK,GRAY,SOFT,EDGE,rect,prog,inout,lerp,stage,line,arrow,cursor,hand,dot,n} from './_shared.js'
// Drag the knob right: the further along the line, the brighter the lamp.
const GRAB=700, GO=900, MOVE=2000, DROP=3100
const X0=56, W=288, Y=178, at=p=>X0+W*p
// A fixed brightness ramp under the track: thin slices, so it reads as one smooth change.
const mix=(a,b,p)=>`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],p)))})`
const ramp=Array.from({length:96},(_,i)=>rect(n(X0+i*3),214,3.4,18,0,mix([92,97,115],[255,205,60],i/95))).join('')
// A soft streak over every place the knob has passed.
const trail=p=>p>.21?rect(n(at(.2)-20),Y-20,n(at(p)-at(.2)+40),40,20,PU,'data-trail opacity=".22"'):''
function view(p){
  let s=stage('#cfd8f6')
  s+=dot(200,76,n(36+32*p),'#ffd166',`opacity="${n(.5*p)}"`)
  for(let i=0;i<7;i++){
    const a=Math.PI*(i/6), c=Math.cos(a), k=Math.sin(a), r=58+16*p
    s+=line(`M${n(200-48*c)} ${n(76+48*k)}L${n(200-r*c)} ${n(76+r*k)}`,'#f2a900',6,`opacity="${n(Math.max(0,p-.2)*1.25)}"`)
  }
  // The lamp keeps its shape; only the light changes.
  s+=dot(200,88,27,'#8b90a3')+dot(200,88,27,'#ffd166',`data-light opacity="${n(p)}"`)
  s+=line('M200 22v18','#4d5366',6)+`<path d="M164 84q0-46 36-46t36 46Z" fill="#4d5366" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`
  s+=rect(X0,Y-8,W,16,8,GRAY)+rect(X0,Y-8,n(W*p),16,8,PU,'data-fill')
  s+=rect(X0-7,Y-17,7,34,3,EDGE)+rect(X0+W,Y-17,7,34,3,EDGE)
  return s+ramp
}
const knob=p=>`<g data-knob>${dot(at(p),Y+3,23,INK,'opacity=".18"')}${dot(at(p),Y,23,'#fff',`stroke="${PU}" stroke-width="6"`)}</g>`
export default {
  end: 4200,
  draw(t){
    if(t===null)return view(.8)+trail(.8)
      +dot(at(.2),Y,20,SOFT,`stroke="${PU}" stroke-width="3" stroke-dasharray="6 5"`)
      +knob(.8)+arrow(at(.2),Y-36,at(.72),Y-36,PU,7)
      +dot(at(.8),Y,33,'none',`stroke="${PU}" stroke-width="3"`)+cursor(n(at(.8)+4),Y+6,true)
    const p=lerp(.2,.8,inout(prog(t,GO,MOVE))), x=at(p)+4
    let s=view(p)+trail(p)+knob(p)
    if(t>=GRAB&&t<DROP)s+=dot(at(p),Y,33,'none',`stroke="${PU}" stroke-width="3.5"`)+cursor(n(x),Y+6,true)
    else s+=hand(t,t<GRAB?[[0,306,120],[600,at(.2)+4,Y+6]]:[[DROP,at(.8)+4,Y+6],[3400,at(.8)+4,Y+6],[4000,340,120]])
    return s
  },
  frames: [[800,'Grab the knob'],[1900,'Brightens all the way'],[2950,'Further means brighter'],[4200,'It stays there']],
  label: 'A pointer drags a round knob along a line from near the left end to near the right end, and the lamp above grows brighter all the way as the line fills, smoothly, like the dim to bright strip below the line.'
}
