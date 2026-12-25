// node measure-moves.mjs <folder with answers named <model>-<bounce|spring|stagger>.txt>. Opens each answer offline and measures it.
import {readFileSync,readdirSync} from 'node:fs'
import {createRequire} from 'node:module'
const {chromium}=createRequire(new URL('../../app/package.json',import.meta.url))('playwright-core')
const dir=process.argv[2]+'/',b=await chromium.launch({channel:'chrome'})
const one=async(f,reduced)=>{
 const c=await b.newContext({offline:true,reducedMotion:reduced?'reduce':'no-preference',viewport:{width:1200,height:900}}),p=await c.newPage()
 await p.setContent(readFileSync(dir+f,'utf8').replace(/^[\s\S]*?(?=<!doctype|<html)/i,'').replace(/```[\s\S]*$/,''))
 const s=await p.evaluate(sel=>new Promise(r=>{const o=[],t0=performance.now();document.querySelector('#go').click();const k=()=>{const t=performance.now()-t0;o.push([t,...[...document.querySelectorAll(sel)].map(e=>[e.getBoundingClientRect().y,e.getBoundingClientRect().height?+getComputedStyle(e).opacity:0])]);t<2600?requestAnimationFrame(k):r(o)};requestAnimationFrame(()=>requestAnimationFrame(k))}),f.includes('stagger')?'.item':'#card')
 await c.close()
 if(f.includes('stagger')){
  const first=[0,1,2,3,4].map(i=>s.find(r=>r[i+1]&&r[i+1][1]>.03)?.[0]);return {file:f,'start gaps ms':first.slice(1).map((t,i)=>Math.round(t-first[i])).join(' ')}
 }
 const end=s.at(-1)[1][0],start=Math.min(...s.map(r=>r[1][0])),d=s.map(r=>[r[0],(r[1][0]-end)/(end-start||1)*100])
 const peaks=[];for(let i=1;i<d.length-1;i++)if(d[i][1]<-.5&&d[i][1]<=d[i-1][1]&&d[i][1]<d[i+1][1]&&d[i][1]>-60)peaks.push(+(-d[i][1]).toFixed(1))
 return {file:f,travel:Math.round(end-start),'past end %':+Math.max(...d.map(x=>x[1])).toFixed(1),'heights back before the end %':peaks.join(' '),'within 2% after ms':Math.round(d.findLast(x=>Math.abs(x[1])>2)?.[0]||0)}
}
const files=readdirSync(dir).filter(f=>f.endsWith('.txt'))
console.table(await Promise.all(files.map(f=>one(f))));console.log('With reduced motion:');console.table(await Promise.all(files.map(f=>one(f,true))));await b.close()
