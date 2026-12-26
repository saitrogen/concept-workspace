import {PU,INK,SOFT,EDGE,rect,prog,out,stage,bar,bold,mid,line,dot,n} from './_shared.js'
// Press Ctrl+K, type dar, press Enter: a box called by keys runs a command and the app turns dark.
const KEYS=500, BOX=600, TYPE=[1400,1900,2400], ENTER=3300, DARK=ENTER+150
const COMMANDS=['Dark mode','Delete draft','Open dashboard','Share page']
function key(x,y,w,label,down,size=24){
  const d=down?5:0
  return rect(x,y+7,w,44,10,INK)+rect(x,y+d,w,44,10,down?PU:'#fff',`data-key="${label}" data-down="${down?1:0}" stroke="${INK}" stroke-width="3"`)
    +bold(x+w/2,y+d+31,label,size,down?'#fff':INK,mid)
}
function app(dark){
  const paper=dark?'#1d2030':'#fff', side=dark?'#2b2f45':'#e8e9f1', block=dark?'#3a3f5a':'#d6d8e1'
  return stage('#e9ddf7',paper)+rect(116,26,256,30,8,side)+bar(128,36,90,10,block)
    +rect(116,66,122,84,10,side)+rect(250,66,122,84,10,side)+rect(116,160,256,64,10,side)
    +bar(130,82,84,10,block)+bar(264,82,70,10,block)+bar(130,178,200,10,block)+bar(130,200,150,10,block)
}
function box(typed,opacity){
  const list=COMMANDS.filter(c=>c.toLowerCase().includes(typed))
  let s=`<g data-box opacity="${n(opacity)}">`+rect(106,22,270,206,16,INK,'opacity=".25"')
    +rect(108,20,262,200,14,'#fff',`stroke="${INK}" stroke-width="3"`)
    +dot(132,44,8,'none',`stroke="${INK}" stroke-width="3"`)+line('M138 50l7 7',INK,3)
    +bold(156,54,typed,26)+rect(158+typed.length*14,31,3,28,0,PU)
    +line('M110 68h258',EDGE,2)
  list.forEach((c,i)=>{s+=(i?'':rect(116,76,246,34,8,PU))+bold(130,100+i*35,c,22,i?INK:'#fff')})
  return s+'</g>'
}
const down=(t,at,len=260)=>t>=at&&t<at+len
function view(t){
  const rest=t===null
  const fade=rest?1:t<ENTER+80?out(prog(t,BOX,150)):0
  const dark=!rest&&t>=DARK
  const typed=rest?'da':'dar'.slice(0,TYPE.filter(at=>t>=at).length)
  let s=app(dark)
  if(fade>0)s+=box(typed,fade)
  const call=rest||down(t,KEYS,400)
  s+=key(22,34,72,'Ctrl',call)+bold(58,108,'+',26,dark?'#fff':INK,mid)+key(34,116,48,'K',call)
  if(!rest&&t>=TYPE[0]&&t<ENTER-300){
    const i=TYPE.filter(at=>t>=at).length-1
    if(down(t,TYPE[i]))s+=key(34,176,48,'DAR'[i],true)
  }
  if(!rest&&t>=ENTER-300)s+=key(20,176,78,'Enter',down(t,ENTER,400),22)
  return s
}
export default {
  end: 4600,
  draw: view,
  frames: [[800,'Keys call a box'],[2600,'Type what you want'],[3350,'Press Enter'],[4600,'The command runs']],
  label: 'Pressing Ctrl and K calls up a search box over the app, typing d, a, r narrows the commands to Dark mode, and Enter turns the whole screen dark.'
}
