import {PU,INK,SOFT,rect,prog,out,bold,mid,line,text,dot,n} from './_shared.js'
// A phone feature page assembles into one rectangle: the big tile first, then the rest 150 ms apart.
const START=[300,600,750,900,1050], D=300
const camera=rect(64,46,88,66,12,'#fff')+rect(78,37,30,14,5,'#fff')+dot(108,79,25,INK)+dot(108,79,13,'#a78bfa')+dot(141,57,4,INK)
const tiles=[
  [18,16,178,142,PU, camera+bold(107,144,'Camera',25,'#fff',mid)],
  [204,16,85,67,'#bfe3c8', rect(225,27,38,21,5,'none',`stroke="${INK}" stroke-width="3"`)+rect(265,33,4,9,2,INK)+rect(229,31,25,13,2,INK)+bold(246.5,71,'Battery',15,INK,mid)],
  [297,16,85,67,'#f9e3c4', bold(339.5,48,'170 g',22,INK,mid)+bold(339.5,71,'Weight',15,INK,mid)],
  [204,91,178,67,'#fff', bold(220,121,'256 GB',24)+text(220,144,'Storage',16,INK)+dot(350,125,19,'none',`stroke="${SOFT}" stroke-width="9"`)+line('M350 106a19 19 0 1 1-18 25',PU,9)],
  [18,166,364,68,INK, rect(36,180,70,40,6,'#8fc3f0')+line('M40 216l20-20 14 12 10-8 18 16',INK,3)+bold(124,209,'Bright screen',24,'#fff')]
]
function tile([x,y,w,h,fill,inside],p){
  if(p<=0)return ''
  const s=.95+.05*p, cx=x+w/2, cy=y+h/2
  return `<g data-tile opacity="${n(p)}" transform="translate(${n(cx*(1-s))} ${n(cy*(1-s))}) scale(${n(s)})">`+rect(x,y,w,h,14,fill)+inside+'</g>'
}
function view(t){
  return rect(0,0,400,250,0,'#c9c3ee')
    +rect(11,9,378,232,19,'none',`stroke="${INK}" stroke-width="3" stroke-dasharray="9 6"`)
    +tiles.map((a,i)=>tile(a,t===null?1:out(prog(t,START[i],D)))).join('')
}
export default {
  end: 2600,
  draw: view,
  frames: [[520,'Big tile first'],[880,'Smaller ones join'],[1200,'Wide one slots in'],[2600,'One tidy rectangle']],
  label: 'A large camera tile appears first, then smaller tiles and one wide tile slot in around it until they fill one rectangle with even gaps.'
}
