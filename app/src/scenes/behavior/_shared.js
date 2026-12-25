// Little people and small props shared by the behavior scenes.
import {INK, PU, clamp, prog, inout, out, rect, text} from '../kit.js'
export {clamp, prog, lerp} from '../kit.js'
export const LAV='#b5a5f3'
export const RED='#d6453d', SUN='#ffc233', GREEN='#1f8a5b', GREY='#b9bcc8', WHITE='#fff', LINE='#c6c6d6'
export const BLUE='#2f7fc1', ORANGE='#f08a24'
export const n=v=>+v.toFixed(2)
// Puts a soft color behind a whole scene.
export const tinted=(color,scene)=>({...scene,draw:t=>rect(0,0,400,250,0,color)+scene.draw(t)})
export const say=(x,y,s,size=16,fill=INK,anchor='middle',weight=750)=>text(n(x),n(y),s,size,fill,`text-anchor="${anchor}" font-weight="${weight}"`)
export const show=(o,body)=>o<=0?'':o>=1?body:`<g opacity="${n(o)}">${body}</g>`
export const move=(x,y,body,s=1)=>`<g transform="translate(${n(x)} ${n(y)})${s===1?'':` scale(${n(s)})`}">${body}</g>`
export const ln=(x1,y1,x2,y2,stroke=INK,w=3,a='')=>`<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${a}/>`
export const path=(d,fill='none',stroke=INK,w=3,a='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${a}/>`
export const dot=(x,y,r,fill,a='')=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${a}/>`
export const ramp=(t,from,len)=>inout(prog(t,from,len))
export const pop=(t,from,len=250)=>out(prog(t,from,len))
// An arrow with a solid head, ending at the second point.
export function arrow(x1,y1,x2,y2,color=INK,w=4){
  const a=Math.atan2(y2-y1,x2-x1), h=w*2.6, p=(d,s)=>`${n(x2-h*Math.cos(a)+d*h*.6*Math.sin(a))} ${n(y2-h*Math.sin(a)-d*h*.6*Math.cos(a))}`
  return ln(x1,y1,x2-h*.7*Math.cos(a),y2-h*.7*Math.sin(a),color,w)+`<path d="M${x2} ${y2}L${p(1)}L${p(-1)}z" fill="${color}"/>`
}
// person(feet x, feet y). About 82 units tall at size 1. Hands are offsets from the feet point.
// Six looks (skin and hair), so that the little people are not all alike.
export const SKIN=['#f6c49a','#a86b45','#e0a576','#8a5638','#f2b48d','#c98d62']
const HAIR=[['short','#3a2a22'],['bun','#1d1a20'],['curly','#241a16'],['long','#5a3522'],['short','#c9842f'],['long','#1f1c24']]
const cap='<path d="M-14 -67Q-17 -84 0 -83Q17 -84 14 -67Q9 -77 2 -76Q-7 -73 -14 -67z"'
function hair(style,c){
  const top=style==='curly'?[[-12,-73],[-8,-79],[0,-82],[8,-79],[12,-73]].map(([x,y])=>dot(x,y,6,c)).join('')
    :`${cap} fill="${c}"/>`+(style==='bun'?dot(0,-86,7,c):'')
  const back=style==='long'?`<path d="M-15 -68Q-18 -85 0 -84Q18 -85 15 -68L18 -48H7V-64H-7V-48H-18z" fill="${c}"/>`:''
  return {back,top}
}
export function person(x,y,{look=0,skin=null,s=1,color=PU,walk=null,mood='flat',dir=0,lean=0,left=null,right=null,sit=false}={}){
  const sk=skin||SKIN[look%6], {back,top:front}=hair(...HAIR[look%6])
  const swing=walk===null?0:Math.sin(walk)*7, bob=walk===null?0:-Math.abs(Math.cos(walk))*3
  const legs=sit?path('M-6 -22L14 -20L16 0M4 -22L24 -20L26 0','none',INK,6)
    :path(`M-6 -24L${n(-7+swing)} 0M6 -24L${n(7-swing)} 0`,'none',INK,6)
  const arm=(side,h)=>{const hx=h?h[0]:side*20-side*swing*.5, hy=h?h[1]:-28
    return path(`M${side*12} -46Q${n((side*12+hx)/2+side*5)} ${n((-46+hy)/2+4)} ${n(hx)} ${n(hy)}`,'none',color,6)+dot(hx,hy,4,sk)}
  const mouth={happy:'M-5 -63Q0 -57 5 -63',flat:'M-4 -61L4 -61',sad:'M-5 -59Q0 -64 5 -59',o:'M-2 -61a2.5 3 0 1 0 5 0a2.5 3 0 1 0 -5 0'}[mood]
  const top=`<g transform="rotate(${n(lean)} 0 -24)">${back}${arm(-1,left)}<path d="M-13 -22V-38Q-13 -53 0 -53Q13 -53 13 -38V-22Q13 -19 10 -19H-10Q-13 -19 -13 -22z" fill="${color}"/>${dot(0,-67,14,sk)}${front}${dot(-4.5+dir*4,-69,2,INK)}${dot(4.5+dir*4,-69,2,INK)}<g transform="translate(${dir*3} 0)">${path(mouth,'none',INK,2.2)}</g>${arm(1,right)}</g>`
  return move(x,y+bob,legs+top,s)
}
// Walking from x0 to x1 during [from, from+len].
export function walkTo(t,from,len,x0,x1){const p=prog(t,from,len);return {x:x0+(x1-x0)*p, walk:p>0&&p<1?p*Math.abs(x1-x0)/9:null, p}}
// A pointing hand whose fingertip is at (x,y).
export function hand(x,y,press=false,size=1,skin=SKIN[0]){
  return move(x,y,`<path d="M-5 0Q-5 -6 0 -6Q5 -6 5 0V20L9 19Q13 16 16 20Q20 18 22 23Q27 22 27 28V40Q27 52 19 58H3Q-3 52 -14 36Q-16 30 -10 30L-5 34z" fill="${skin}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>${rect(1,56,20,12,3,PU,`stroke="${INK}" stroke-width="2.4"`)}`,size*(press?.93:1))
}
export function bubble(x,y,w,h,tx,ty,body){
  return `<path d="M${n(x+w/2-9)} ${n(y+h-2)}L${n(tx)} ${n(ty)}L${n(x+w/2+9)} ${n(y+h-2)}" fill="${WHITE}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`+rect(n(x),n(y),n(w),n(h),14,WHITE,`stroke="${INK}" stroke-width="2"`)+`<path d="M${n(x+w/2-7)} ${n(y+h-1.5)}H${n(x+w/2+7)}" stroke="${WHITE}" stroke-width="3"/>`+body
}
export const tick=(x,y,s=1,color=WHITE,w=4)=>move(x,y,path('M-8 0L-2 7L10 -8','none',color,w),s)
export const cross=(x,y,r=9,color=RED,w=5)=>ln(x-r,y-r,x+r,y+r,color,w)+ln(x+r,y-r,x-r,y+r,color,w)
export const floor=(y=228)=>ln(12,y,388,y,LINE,3)
