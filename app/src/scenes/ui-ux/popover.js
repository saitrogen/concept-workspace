import {PU,INK,rect,prog,out,stage,raised,bar,bold,mid,line,hand,pressed,text,QUIET,EDGE,n} from './_shared.js'
// Press Share, a bubble grows out of the button, a click elsewhere closes it.
const OPEN=650, COPY=1900, AWAY=2850
const share='M9 12V2M5 6l4-4 4 4M5 9H2v9h14V9h-3'
function view(t){
  const rest=t===null, p=rest?1:out(prog(t,OPEN+60,200))*(1-prog(t,AWAY+80,140))
  const copied=!rest&&t>=COPY+100
  let s=stage('#d3ece4')+bar(36,40,150,14)+rect(36,70,150,150,10,'#e3e5ee')+bar(210,204,150)+bar(210,220,100,8)
  s+=rect(236,30,128,44,11,p>0?'#ede9fd':'#fff',`stroke="${p>0?PU:EDGE}" stroke-width="${p>0?3.5:2}"`)
  s+=`<g transform="translate(254 42)">${line(share,INK,2.4)}</g>`+bold(284,58,'Share',18)
  if(p>0){
    const k=.75+.25*p
    s+=`<g opacity="${n(p)}" transform="translate(300 80) scale(${n(k)}) translate(-300 -80)">`
    s+=raised(150,96,214,104,'#fff',14,`stroke="${PU}" stroke-width="3.5"`)
    s+=`<path d="M284 97L300 78L316 97" fill="#fff" stroke="${PU}" stroke-width="3.5" stroke-linejoin="round"/>`+rect(286,94,28,6,0,'#fff')
    s+=bold(168,128,'Anyone with link',17)+rect(168,144,178,40,10,!rest&&pressed(t,COPY)?'#4f2ec8':PU)+bold(257,170,copied?'✓ Copied':'Copy link',16,'#fff',mid)+'</g>'
  }
  return s
}
export default {
  end: 3300,
  draw: t => view(t)+(t===null?hand(0,[[0,336,62]]):hand(t,[[0,200,160],[550,336,56],[1200,336,56],[1750,300,166],[2250,300,166],[2750,100,140],[3000,100,140],[3300,120,170]],[OPEN,COPY,AWAY])),
  frames: [[550,'Press Share'],[1200,'Bubble from button'],[2100,'Use it'],[3300,'Click away closes']],
  label: 'A small box with a Copy link button opens from the Share button, the page stays bright, and a click elsewhere closes it.'
}
