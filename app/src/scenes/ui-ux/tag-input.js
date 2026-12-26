import {PU,INK,SOFT,EDGE,rect,prog,out,lerp,pressed,stage,bar,bold,mid,line,hand,arrow,dot,n} from './_shared.js'
// Type milk, press Enter: the word becomes a chip. Press the cross on egg: that chip goes.
const TYPE=[600,900,1200,1500], ENTER=2200, WRAP=ENTER+60, CUT=3500, GONE=CUT+100
function chip(x,word,w,p=1,cross=false){
  return (p>0?rect(x,79,w,54,27,SOFT,`data-chip="${word}" stroke="${PU}" stroke-width="3" opacity="${n(p)}"`):'')
    +bold(x+18,116,word,32)
    +(p>0?`<g opacity="${n(p)}">`+dot(x+w-28,106,16,cross?'#d6453d':PU,`data-remove="${word}"`)+line(`M${x+w-34} 100l12 12M${x+w-22} 100l-12 12`,'#fff',3.5)+'</g>':'')
}
function key(down){
  const d=down?6:0
  return rect(232,180,130,48,11,INK)+rect(232,172+d,130,48,11,down?PU:'#fff',`data-key="Enter" data-down="${down?1:0}" stroke="${INK}" stroke-width="3"`)
    +bold(297,206+d,'Enter',28,down?'#fff':INK,mid)
}
function view(t){
  const rest=t===null
  const typed=rest?'milk':'milk'.slice(0,TYPE.filter(at=>t>=at).length)
  const p=rest?1:out(prog(t,WRAP,150))
  const gone=!rest&&t>=GONE, slide=rest?0:out(prog(t,GONE,200))
  const EGG=44, MILK=186, x=lerp(MILK,EGG,slide)
  let s=stage('#fbe7c3')+bold(34,48,'Ingredients',28)
  s+=rect(32,64,336,84,16,'#fff',`data-field stroke="${PU}" stroke-width="3.5"`)
  if(!gone)s+=chip(EGG,'egg',130,1,!rest&&pressed(t,CUT))
  if(typed)s+=chip(n(x),typed,136,p)
  // the cursor waits after the last word
  const caret=p>0?x+146:MILK+18+[0,27,36,45,61][typed.length]
  if(!rest)s+=rect(n(caret),87,3.5,38,1,PU)
  return s
}
export default {
  end: 4600,
  draw(t){
    if(t===null)return view(t)+key(false)+arrow(282,170,262,139,PU,7)+hand(0,[[0,148,110]])
    let s=view(t)
    const i=TYPE.filter(at=>t>=at).length-1
    if(i>=0&&t<TYPE[i]+200)s+=rect(38,180,58,48,11,INK)+rect(38,178,58,48,11,PU,`data-key="${'milk'[i]}" stroke="${INK}" stroke-width="3"`)+bold(67,212,'milk'[i],30,'#fff',mid)
    s+=key(t>=ENTER&&t<ENTER+300)
    return s+(t>=2800&&t<4100?hand(t,[[2800,250,250],[3400,146,106],[3700,146,106],[4100,200,270]],[CUT]):'')
  },
  frames: [[1600,'Type a word'],[2250,'Press Enter'],[3550,'Press the cross'],[4600,'That word is gone']],
  label: 'In the Ingredients field the word milk is typed and Enter turns it into a removable chip beside egg, then the cross on egg is pressed, egg disappears and milk slides left.'
}
