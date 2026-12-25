import {INK,rect,prog,out,stage,bar,bold,mid,text,dot,QUIET,arrow,PU,n} from './_shared.js'
// Gray shapes hold the places; content arrives into the same places.
const rows=[['Maya Chen','Lunch on Friday?','#d9d0fb'],['Omar Ali','Photos are ready','#c9e8da'],['Lena Park','See you at six','#f8dcc0']]
function view(t){
  const rest=t===null
  let s=stage('#dcdbe4')
  rows.forEach(([name,msg,color],i)=>{
    const y=26+i*70
    const p=rest?(i===0?1:0):out(prog(t,1800+i*250,250))
    if(p<1)s+=`<g opacity="${n(1-p)}">`+dot(66,y+29,27,'#d3d5df')+bar(108,y+10,n(130+i%2*30),16,'#d3d5df')+bar(108,y+36,n(230-i*26),13,'#e2e3ec')+'</g>'
    if(p>0)s+=`<g opacity="${n(p)}">`+dot(66,y+29,27,color)+bold(66,y+37,name[0],22,INK,mid)+bold(108,y+23,name,20)+text(108,y+49,msg,17,QUIET)+'</g>'
  })
  // A light band sweeps over the gray shapes while they wait.
  if(!rest&&t<1800){const x=((t%900)/900)*460-70;s+=`<path d="M${n(x)} 14h44l-30 222h-44Z" fill="#fff" opacity=".6"/>`+rect(0,0,16,250,0,'#dcdbe4')+rect(384,0,16,250,0,'#dcdbe4')}
  return s
}
export default {
  end: 2800,
  draw: t => view(t),
  frames: [[0,'Gray shapes first'],[1350,'Still loading'],[2150,'Fills in place'],[2800,'All loaded']],
  label: 'Gray circles and bars stand where messages will be, then real names and text appear in exactly those places.'
}
