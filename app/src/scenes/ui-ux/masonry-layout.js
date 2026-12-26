import {PU,INK,rect,prog,out,bold,mid,stage,hand,pressed,dot,n} from './_shared.js'
// Press Load more: three pictures arrive one by one, each into the column that is shortest at that moment.
const PRESS=700, FIRST=1100, EACH=900, D=300, W=84, X=[27,117,207]
const skies=[['#8fc3f0','#3f7d5c'],['#f9c98a','#a8553f'],['#c9b8f5','#4f3a99'],['#a9dcc0','#2f6f73']]
// [column, top, height, colour]. Column bottoms start at 201, 91 and 151, and end at 201, 175 and 225.
const OLD=[[0,25,90,0],[1,25,32,1],[2,25,72,2],[0,121,80,1],[1,63,28,3],[2,103,48,0]]
// The middle column takes two pictures (bottom 131, then 175), so the third goes to the right column.
const NEW=[[1,97,34,2],[1,137,38,1],[2,157,68,3]]
function photo(col,y,h,c,extra=''){
  const x=X[col], [sky,hill]=skies[c]
  return rect(x,y,W,h,8,sky)+dot(x+W-18,y+12,6,'#fff')
    +`<path d="M${x} ${y+h-6}L${x+28} ${n(y+h*.45)} ${x+48} ${n(y+h*.72)} ${x+62} ${n(y+h*.58)} ${x+W} ${y+h-8}V${y+h-6}Q${x+W} ${y+h} ${x+W-8} ${y+h}H${x+8}Q${x} ${y+h} ${x} ${y+h-6}Z" fill="${hill}"/>`+extra
}
// The purple frame and number mark a new picture and its order of arrival.
const mark=(col,y,h,i)=>rect(X[col],y,W,h,8,'none',`stroke="${PU}" stroke-width="5"`)+dot(X[col]+16,y+16,11,PU)+bold(X[col]+16,y+21.5,i+1,15,'#fff',mid)
function view(t){
  const rest=t===null
  let s=stage('#d8ead3')+OLD.map(a=>photo(...a)).join('')
  NEW.forEach(([col,y,h,c],i)=>{
    const at=FIRST+i*EACH, p=rest?1:out(prog(t,at+300,D))
    // Before it falls, a dashed outline points out the shortest column.
    if(!rest&&t>=at&&p<1)s+=rect(X[col]+2,y+2,W-4,h-4,7,'#ede9fd',`stroke="${PU}" stroke-width="4" stroke-dasharray="8 6"`)
    if(p>0)s+=`<g data-new opacity="${n(Math.min(1,p*2))}" transform="translate(0 ${n((p-1)*44)})">`+photo(col,y,h,c,mark(col,y,h,i))+'</g>'
  })
  const down=!rest&&pressed(t,PRESS)
  s+=rect(301,171,72,54,12,down?'#3b1d9e':PU,`stroke="${INK}" stroke-width="${down?4:0}"`)+bold(337,195,'Load',18,'#fff',mid)+bold(337,215,'more',18,'#fff',mid)
  return s
}
export default {
  end: FIRST+3*EACH+400,
  draw: t => view(t)+(t===null?'':hand(t,[[0,330,90],[PRESS-100,358,212],[850,358,212],[1250,344,120]],[PRESS])),
  frames: [[750,'Press Load more'],[FIRST+200,'Find shortest column'],[FIRST+2*EACH+200,'Shortest has changed'],[FIRST+3*EACH+400,'Packed, no rows']],
  label: 'After Load more is pressed, three pictures of different heights drop one by one into whichever of the three columns is shortest at that moment.'
}
