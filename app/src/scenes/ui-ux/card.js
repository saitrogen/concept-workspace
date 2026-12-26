import {PU,INK,SOFT,EDGE,GRAY,rect,prog,out,stage,bold,mid,line,hand,text,dot,n,bar,raised,arrow} from './_shared.js'
// Press the picture of the left box: the whole box lifts, then a fuller page about that pet opens.
const OVER=900, PRESS=1600, OPEN=1800
const cat=`<path d="M-30-6L-27-36-8-23Q0-25 8-23L27-36 30-6Q34 28 0 28T-30-6Z" fill="${INK}"/>`
  +dot(-12,-1,5,'#f4c96b')+dot(12,-1,5,'#f4c96b')+line('M-5 11L0 15 5 11','#fff',2.5)
const dog=rect(-27,-28,54,56,25,'#8a5a3b')+rect(-40,-30,19,42,9,INK)+rect(21,-30,19,42,9,INK)
  +dot(-11,-6,4,'#fff')+dot(11,-6,4,'#fff')+rect(-14,4,28,20,10,'#f3ddc4')+dot(0,10,5,INK)
const pet=(x,y,art,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`
function box(x,y,art,back,name,says,on=0,held=false){
  const edge=`stroke="${on?PU:EDGE}" stroke-width="${on?5:2.5}"`
  return (on?raised(x,y,164,198,held?SOFT:'#fff',16,edge):rect(x,y,164,198,16,'#fff',edge))
    +rect(x+12,y+12,140,108,9,back)+pet(x+82,y+70,art,1.25)
    +bold(x+14,y+150,name,25)+text(x+14,y+178,says,19,INK)
}
function page(o){
  return `<g data-detail opacity="${n(o)}">`+rect(16,14,368,222,16,'#fff',`stroke="${PU}" stroke-width="5"`)
    +rect(32,30,150,190,10,'#f9e3c4')+pet(107,128,cat,1.7)
    +bold(200,66,'Milo',30)+text(200,98,'Loves naps',19,INK)
    +[118,136,154].map((y,i)=>bar(200,y,[166,150,120][i],9)).join('')
    +rect(200,180,166,40,10,PU)+bold(283,207,'Adopt Milo',19,'#fff',mid)+'</g>'
}
function view(t){
  const rest=t===null
  const up=rest?1:out(prog(t,OVER,150)), o=rest?0:out(prog(t,OPEN,300))
  const held=!rest&&t>=PRESS&&t<PRESS+200
  let s=rect(0,0,400,250,0,'#dbe8f7')
  s+=box(210,28,dog,'#cfe5d4','Bo','Likes to run')
  s+=box(26,n(28-4*up),cat,'#f9e3c4','Milo','Loves naps',up>0?1:0,held)
  if(rest||held)s+=dot(108,94,27,'none','stroke="#fff" stroke-width="8"')+dot(108,94,27,'none',`stroke="${PU}" stroke-width="4"`)
  if(o>0)s+=page(o)
  return s
}
export default {
  end: 3600,
  draw: t => view(t)+(t===null?arrow(13,190,13,50,PU,5)+hand(0,[[0,112,96]]):hand(t,[[0,197,214],[500,197,214],[OVER+100,112,96],[2200,112,96],[2900,372,206]],[PRESS])),
  frames: [[500,'Two separate boxes'],[1300,'Whole box lifts'],[1700,'Press the picture'],[3600,'More about Milo']],
  label: 'Pressing the picture in the left pet box lifts the whole box and opens a fuller page about that pet, while the right box stays where it is.'
}
