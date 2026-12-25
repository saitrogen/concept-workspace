import {readFileSync,readdirSync} from 'node:fs'
import {createRequire} from 'node:module'
const {chromium}=createRequire(new URL('../../app/package.json',import.meta.url))('playwright-core')
const dir=process.argv[2]+'/',b=await chromium.launch({channel:'chrome'})
const one=async(f,reduced)=>{
 const c=await b.newContext({offline:true,reducedMotion:reduced?'reduce':'no-preference',viewport:{width:1200,height:700}}),p=await c.newPage()
 const html=readFileSync(dir+f,'utf8').replace(/^[\s\S]*?(?=<!doctype|<html)/i,'').replace(/```[\s\S]*$/,'')
 await p.setContent(html)
 const s=await p.evaluate(()=>new Promise(r=>{const el=document.querySelector('#card'),x0=el.getBoundingClientRect().x,o=[],t0=performance.now();document.querySelector('#go').click();const k=()=>{const t=performance.now()-t0;o.push([t,el.getBoundingClientRect().x-x0]);t<2500?requestAnimationFrame(k):r(o)};k()}))
 await c.close()
 const end=s.at(-1)[1],d=s.map(([t,x])=>[t,(x-end)/(end||1)*100]);let cross=0,sign=-1
 for(const[,v]of d)if(Math.abs(v)>.4){const n=Math.sign(v);if(n!==sign){cross++;sign=n}}
 const last=d.findLast(([,v])=>Math.abs(v)>.4)?.[0]||0
 return {end:Math.round(end),past:+Math.max(...d.map(x=>x[1])).toFixed(1),times:cross,ms:Math.round(last)}
}
const files=readdirSync(dir).filter(f=>f.endsWith('.txt')).sort((x,y)=>x.at(-6).localeCompare(y.at(-6)))
const rows=await Promise.all(files.map(async f=>{const n=await one(f),r=await one(f,true);return {file:f.replace('.txt',''),travel:n.end,'past %':n.past,'line crossings':n.times,'settled ms':n.ms,'past % (reduced)':r.past}}))
console.table(rows);await b.close()
