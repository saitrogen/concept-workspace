// Helpers for the image composition scenes. Each scene is a picture inside a frame.
import {INK, rect, text, prog, inout} from '../kit.js'
export {INK, rect, text, prog, lerp, clamp} from '../kit.js'
export const n=v=>+v.toFixed(2)
export const ramp=(t,from,len)=>inout(prog(t,from,len))
export const path=(d,fill='none',a='')=>`<path d="${d}" fill="${fill}" ${a}/>`
export const stroke=(d,c,w,a='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${a}/>`
export const dot=(x,y,r,fill,a='')=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${a}/>`
export const oval=(x,y,rx,ry,fill,a='')=>`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${a}/>`
export const show=(o,body)=>o<=0?'':o>=1?body:`<g opacity="${n(o)}">${body}</g>`
export const at=(x,y,body,s=1)=>`<g transform="translate(${n(x)} ${n(y)})${s===1?'':` scale(${n(s)})`}">${body}</g>`
export const say=(x,y,s,size=20,fill=INK,anchor='middle')=>text(n(x),n(y),s,size,fill,`text-anchor="${anchor}" font-weight="750"`)
// The frame of the picture: a mount around it and a clear edge line.
export const F={x:10,y:10,w:380,h:230}
export const edge=(mount='#fff',line=INK,x=F.x,y=F.y,w=F.w,h=F.h)=>
  stroke(`M0 0H400V250H0zM${x} ${y}V${y+h}H${x+w}V${y}z`,'none',0).replace('fill="none"',`fill="${mount}" fill-rule="evenodd"`)
  +rect(x,y,w,h,0,'none',`stroke="${line}" stroke-width="3"`)
