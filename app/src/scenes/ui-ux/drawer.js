import {PU,INK,SOFT,rect,prog,out,stage,bar,bold,line,hand,pressed,arrow,text,n} from './_shared.js'
// Press the menu icon, the panel slides from the left edge, a click on the dimmed page sends it back.
const OPEN=650, SHUT=2400
const item=(y,w,icon,on)=>(on?rect(30,y-25,158,38,9,SOFT):'')+`<g transform="translate(42 ${y-15})">${line(icon,on?PU:INK,2.4)}</g>`+bold(72,y,w,18,on?PU:INK)
function view(t){
  const rest=t===null, p=rest?1:out(prog(t,OPEN+60,300))*(1-out(prog(t,SHUT+80,260)))
  let s=stage('#cfe2fa')+line('M36 36h26M36 46h26M36 56h26',INK,4)+bar(78,40,110,12)+rect(36,76,328,100,10,'#e3e5ee')+bar(36,192,300)+bar(36,212,220)
  if(p>0){
    s+=rect(16,14,368,222,16,INK,`opacity="${n(.6*p)}"`)
    s+=`<g data-panel transform="translate(${n(-190*(1-p))} 0)" ${p<.12?`opacity="${n(p/.12)}"`:''}>`
    s+=rect(202,14,8,222,0,INK,'opacity=".22"')+`<path d="M32 14H202V236H32Q16 236 16 220V30Q16 14 32 14Z" fill="#fff"/>`
    s+=bold(36,50,'Menu',20)+item(100,'Home','M1 9l8-7 8 7M3 8v9h12V8',true)+item(146,'Photos','M1 2h16v14H1zM3 14l4-5 3 3 2-2 3 4')+item(192,'Settings','M1 5h16M1 13h16M6 2v6M12 10v6')+'</g>'
    // Cover the margin so the panel comes from the window edge.
    s+=rect(0,0,16,250,0,'#cfe2fa')
  }
  return s
}
export default {
  end: 3200,
  draw: t => view(t)+(t===null?arrow(224,125,330,125,'#fff',8):hand(t,[[0,190,170],[550,50,46],[1300,50,46],[2200,300,150],[2600,300,150],[3200,250,190]],[OPEN,SHUT])),
  frames: [[550,'Press menu icon'],[810,'Slides from edge'],[1700,'Page behind dims'],[3200,'Tucked away again']],
  label: 'A menu panel slides in from the left edge over a dimmed page, then slides back out.'
}
