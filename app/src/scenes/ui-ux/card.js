import {PU,INK,SOFT,EDGE,rect,prog,out,stage,bold,mid,line,hand,text,dot,n,bar,raised} from './_shared.js'
// Point at the picture of the left box: the whole box lifts. Press its text: a page about that pet opens.
// The lift is drawn larger than the 4 px of the words, so that it can be seen on a small card.
const OVER=900, PRESS=2000, OPEN=2200
const cat=`<path d="M-30-6L-27-36-8-23Q0-25 8-23L27-36 30-6Q34 28 0 28T-30-6Z" fill="${INK}"/>`
  +dot(-12,-1,5,'#f4c96b')+dot(12,-1,5,'#f4c96b')+line('M-5 11L0 15 5 11','#fff',2.5)
const dog=rect(-27,-28,54,56,25,'#8a5a3b')+rect(-40,-30,19,42,9,INK)+rect(21,-30,19,42,9,INK)
  +dot(-11,-6,4,'#fff')+dot(11,-6,4,'#fff')+rect(-14,4,28,20,10,'#f3ddc4')+dot(0,10,5,INK)
const pet=(x,y,art,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`
function box(x,y,art,back,name,says,on=0,held=false){
  const edge=`stroke="${on?PU:EDGE}" stroke-width="${on?5:2.5}"`
  return (on?raised(x,y,164,180,held?SOFT:'#fff',16,edge):rect(x,y,164,180,16,'#fff',edge))
    +rect(x+12,y+12,140,96,9,back)+pet(x+82,y+62,art,1.15)
    +bold(x+14,y+137,name,25)+text(x+14,y+164,says,19,INK)
}
// The screen header. A back arrow appears only on the page about one pet.
const header=(title,x)=>rect(0,0,400,46,0,'#fff')+rect(0,45,400,2,0,EDGE)+bold(x,31,title,22)
// A full screen with no border, so it cannot read as a bigger card.
function page(o){
  return `<g data-detail opacity="${n(o)}">`+rect(0,0,400,250,0,'#fff')+header('About Milo',58)
    +line('M42 23H16M27 12L16 23 27 34',INK,4)
    +rect(0,47,400,106,0,'#f9e3c4')+pet(200,104,cat,1.45)
    +bold(20,184,'Milo',27)+text(92,183,'Loves naps',19,INK)
    +[200,217,234].map((y,i)=>bar(20,y,[360,330,250][i],9)).join('')+'</g>'
}
function view(t){
  const rest=t===null
  const up=rest?1:out(prog(t,OVER,150)), o=rest?0:out(prog(t,OPEN,300))
  const held=!rest&&t>=PRESS&&t<PRESS+200
  let s=rect(0,0,400,250,0,'#dbe8f7')+header('Adopt a pet',20)
  s+=box(210,60,dog,'#cfe5d4','Bo','Likes to run')
  s+=up>0?rect(34,70,164,176,18,INK,`opacity="${n(.22*up)}"`):''
  s+=box(26,n(60-12*up),cat,'#f9e3c4','Milo','Loves naps',up>0?1:0,held)
  // short click strokes: a press, not something to drag
  if(held)s+=line('M150 200v-13M159 204l9-9M163 214h13',PU,4)
  if(o>0)s+=page(o)
  return s
}
export default {
  end: 4000,
  draw: t => view(t)+(t===null?hand(0,[[0,150,214]]):hand(t,[[0,196,212],[500,196,212],[OVER+100,156,121],[1400,156,121],[1800,150,214],[2500,150,214],[3200,368,190]],[PRESS])),
  frames: [[500,'Two separate boxes'],[1300,'Only this box rises'],[2100,'Press anywhere on it'],[4000,'A new page']],
  label: 'A pointer over the left pet box lifts that whole box, while the right box stays where it is. A press on its text changes the screen to a page about that pet with a back arrow.'
}
