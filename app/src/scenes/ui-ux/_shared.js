import {PU, INK, PALE, rect, text, cursor, clamp, lerp, prog, inout, out} from '../kit.js'
export {PU, INK, PALE, rect, text, cursor, clamp, lerp, prog, inout, out}
export const GRAY='#d6d8e1', EDGE='#80869a', SOFT='#ede9fd', QUIET='#4d5366'
export const n=v=>+v.toFixed(2)
export const bar=(x,y,w,h=10,fill=GRAY,a='')=>rect(x,y,w,h,h/2,fill,a)
export const bold=(x,y,s,size=17,fill=INK,a='')=>text(x,y,s,size,fill,`font-weight="750" ${a}`)
export const mid='text-anchor="middle"'
export const dot=(x,y,r,fill,a='')=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${a}/>`
export const line=(d,color=INK,w=3,a='')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${a}/>`
// Full colored backdrop with a white app window on it.
export const stage=(back,paper='#fff')=>rect(0,0,400,250,0,back)+rect(16,14,368,222,16,paper)
// Soft shadow without filters or IDs.
export const raised=(x,y,w,h,fill='#fff',r=14,a='')=>rect(x-4,y,w+8,h+11,r+4,INK,'opacity=".08"')+rect(x,y+3,w,h+3,r,INK,'opacity=".14"')+rect(x,y,w,h,r,fill,a)
// Position along [ms,x,y] stops, easing between each pair.
export function path(t,stops){
  let i=0;while(i<stops.length-1&&t>=stops[i+1][0])i++
  const a=stops[i],b=stops[i+1]
  if(!b||t<=a[0])return[a[1],a[2]]
  const p=inout((t-a[0])/(b[0]-a[0]));return[lerp(a[1],b[1],p),lerp(a[2],b[2],p)]
}
export const pressed=(t,at)=>t>=at&&t<at+180
// Pointer on its stops, with a ring at each click.
export function hand(t,stops,clicks=[]){
  const [x,y]=path(t,stops)
  let s=''
  for(const c of clicks){const p=prog(t,c,320);if(t>=c&&p<1)s+=`<circle cx="${n(x)}" cy="${n(y)}" r="${n(8+20*out(p))}" fill="none" stroke="${PU}" stroke-width="3" opacity="${n(1-p)}"/>`}
  return s+cursor(n(x),n(y),clicks.some(c=>pressed(t,c)))
}
// An arrow from one point to another, to show the change in the resting picture.
export function arrow(x1,y1,x2,y2,color=PU,w=4){
  const a=Math.atan2(y2-y1,x2-x1),h=11,p=d=>`${n(x2-h*Math.cos(a+d))} ${n(y2-h*Math.sin(a+d))}`
  return line(`M${x1} ${y1}L${x2} ${y2}M${p(.75)}L${x2} ${y2}L${p(-.75)}`,color,w)
}
// A finger for touch screens. The tip is at x, y.
export const finger=(x,y,down)=>`<g data-finger transform="translate(${n(x)} ${n(y)}) rotate(-32) scale(${down?.92:1})">${rect(-13,-12,26,66,13,'#f2b48c',`stroke="${INK}" stroke-width="2.5"`)}${rect(-7,-7,14,16,7,'#fbe0cf')}</g>`
// Finger on its stops, with a ring at each tap. Use hand() for a mouse.
export function touch(t,stops,taps=[]){
  const [x,y]=path(t,stops)
  let s=''
  for(const c of taps){const p=prog(t,c,320);if(t>=c&&p<1)s+=`<circle cx="${n(x)}" cy="${n(y)}" r="${n(8+20*out(p))}" fill="none" stroke="${PU}" stroke-width="3" opacity="${n(1-p)}"/>`}
  return s+finger(x,y,taps.some(c=>pressed(t,c)))
}
