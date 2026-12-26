import {PU,rect,prog,inout,out,stage,dot,n} from './_shared.js'
// First the same pictures stand in rows and leave holes. Then the holes close, column by column, and one more picture takes the shortest column.
const CLOSE=1300, D=900, SLOT=2700, LAND=3500, W=112, X=[26,144,262], GAP=6, TOP=24
const skies=[['#8fc3f0','#3f7d5c'],['#f9c98a','#a8553f'],['#c9b8f5','#4f3a99'],['#a9dcc0','#2f6f73']]
// [column, height, colour], two rows of three. Each lower picture stands under the column that is shortest when its turn comes,
// so closing the holes gives the true order: columns of 44, 66 and 92, then 140, 112 and 158, and the next one goes to the middle.
const ROW1=[[0,44,1],[1,66,2],[2,92,0]], ROW2=[[0,90,3],[1,40,0],[2,60,1]]
const NEXT=[1,70,2], TALLEST=92
// The hill keeps its shape in every picture. A taller picture only has more sky.
function photo(col,y,h,c){
  const [sky,hill]=skies[c]
  return `<svg data-photo x="${X[col]}" y="${n(y)}" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}">`+rect(0,0,W,h,9,sky)
    +dot(W-22,15,7,'#fff')+`<path d="M0 ${h}V${h-12}L34 ${h-34} 58 ${h-15} 76 ${h-26} ${W} ${h-8}V${h}Z" fill="${hill}"/></svg>`
}
const hole=(col,y,h)=>rect(X[col]+2,y+2,W-4,h-4,7,'#fff0f0','stroke="#d6453d" stroke-width="3" stroke-dasharray="7 6"')
const slot=(col,y,h)=>rect(X[col]+2,y+2,W-4,h-4,8,'#ede9fd',`stroke="${PU}" stroke-width="4" stroke-dasharray="8 6"`)
function view(t){
  const rest=t===null, p=rest?1:inout(prog(t,CLOSE,D))
  let s=stage('#d8ead3')
  // Holes under the short pictures of the first row, for as long as the rows stand.
  if(p===0)for(const [col,h] of ROW1)if(TALLEST-h>10)s+=hole(col,TOP+h+GAP,TALLEST-h-GAP)
  for(const [col,h,c] of ROW1)s+=photo(col,TOP,h,c)
  for(const [col,h,c] of ROW2)s+=photo(col,TOP+GAP+TALLEST+(ROW1[col][1]-TALLEST)*p,h,c)
  const [col,h,c]=NEXT, y=TOP+ROW1[col][1]+ROW2[col][1]+2*GAP, q=rest?1:out(prog(t,LAND,350))
  if(!rest&&t>=SLOT&&q<1)s+=slot(col,y,h)
  if(q>0)s+=`<g data-new opacity="${n(Math.min(1,q*2))}" transform="translate(0 ${n((q-1)*30)})">${photo(col,y,h,c)}</g>`
  return s
}
export default {
  end: 4700,
  draw: view,
  frames: [[900,'Rows leave holes'],[2350,'Columns close them'],[3200,'Next: shortest column'],[4700,'Packed, uneven bottom']],
  label: 'Six pictures of different heights stand in two rows with holes between them. The holes close as each column packs together, and one more picture takes the column that is shortest.'
}
