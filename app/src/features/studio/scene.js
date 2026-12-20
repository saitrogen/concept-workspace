import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// All geometry is built once. Distances are local teaching units.
export function buildScene(){
 const scene=new T.Scene()
 scene.background=new T.Color(0x91d5fb)
 scene.fog=new T.FogExp2(0xd2eafd,.026)
 const materials=new Map()
 function shape(parent,geo,color,x,y,z){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.74,flatShading:geo.type!=='RoundedBoxGeometry'}))
  const mesh=new T.Mesh(geo,materials.get(color))
  mesh.position.set(x,y,z)
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
  return mesh
 }
 const robot=new T.Group()
 scene.add(robot)
 robot.rotation.y=.21
 const orange=0xff671b, cream=0xfff0cd, ink=0x20304a, joint=0x394862
 function box(color,x,y,z,w,h,d,r=.05){
  return shape(robot,new RoundedBoxGeometry(w,h,d,3,r),color,x,y,z)
 }
 const ball=(color,x,y,z,r)=>shape(robot,new T.SphereGeometry(r,24,16),color,x,y,z)
 box(orange,0,1.62,0,1.32,.94,.92,.23)
 box(cream,0,1.61,.34,1.22,.81,.33,.16)
 box(ink,0,1.61,.41,1.13,.72,.28,.14)
 box(joint,0,1.16,0,.42,.27,.4)
 box(cream,0,.835,0,.87,.65,.64,.16)
 box(orange,0,.86,-.36,.77,.56,.33,.09)
 box(orange,0,.84,.318,.44,.245,.05,.03)
 box(ink,0,.84,.348,.26,.07,.018)
 box(ink,-.36,2.18,0,.043,.33,.043)
 ball(orange,-.36,2.38,0,.094)
 for(const sign of [-1,1]){
  const x=sign*.24
  box(0x91ffff,x,1.63,.556,.114,.245,.035,.017).material.emissive.setHex(0x57ceef)
  box(joint,sign*.65,1.6,0,.16,.48,.45,.08)
  box(cream,sign*.74,1.6,0,.082,.34,.32,.04)
  ball(joint,sign*.46,.98,0,.14)
  box(orange,sign*.58,.815,0,.25,.44,.37,.1).rotation.z=sign*.18
  box(ink,sign*.63,.535,.02,.23,.22,.27,.09)
  box(joint,x,.42,0,.225,.46,.25)
  box(orange,x,.184,.07,.397,.28,.59,.09)
  box(ink,x,.058,.07,.408,.115,.6,.044)
 }
 box(cream,-.09,.84,.365,.053,.045,.01)
 box(cream,0,.84,.365,.053,.045,.01)

 let seed=837
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 function rock(color,x,y,z,w,h,d){
  const mesh=shape(scene,new T.DodecahedronGeometry(1),color,x,y,z)
  mesh.scale.set(w,h,d)
  mesh.rotation.y=6*random()
  return mesh
 }
 const ground=shape(scene,new T.CylinderGeometry(6,7,1,32),0x92bd66,0,-.5,1)
 ground.castShadow=false
 const lake=shape(scene,new T.PlaneGeometry(160,160),0x39b4c8,0,-.68,0)
 lake.rotation.x=-Math.PI/2
 lake.castShadow=false
 for(let i=0;i<100;i++){
  const glint=shape(scene,new T.PlaneGeometry(.2+random()*1.7,.05+random()*.12),0x9ce7ee,random()*36-18,-.672,-5-random()*14)
  glint.rotation.x=-Math.PI/2
  glint.castShadow=false
 }
 // Irregular rings form ridges and a broken snow line.
 function peak(x,z,h,r){
  const rings=[[],[],[]]
  for(let i=0;i<9;i++){
   const a=i*Math.PI*2/9, size=r*(.8+.4*random()), snow=.59+random()*.24
   const base=new T.Vector3(x+Math.sin(a)*size,-1,z+Math.cos(a)*size)
   const tip=new T.Vector3(x+.16*r,h,z)
   rings[0].push(base)
   rings[1].push(base.clone().lerp(tip,snow))
   rings[2].push(tip)
  }
  for(let k=0;k<2;k++){
   const geo=new T.BufferGeometry().setFromPoints([...rings[k],...rings[k+1]])
   const faces=[]
   for(let i=0;i<9;i++){
    const j=(i+1)%9
    faces.push(i,j,i+9,j,j+9,i+9)
   }
   geo.setIndex(faces)
   geo.computeVertexNormals()
   shape(scene,geo,k?0xffffff:0x5276a0,0,0,0).castShadow=false
  }
 }
 for(let i=-4;i<=4;i++)peak(i*7,-25-random()*5,4+random()*6,8+random()*5)
 for(let i=-6;i<=6;i++)rock(0x326f77,i*4,-.8,-17-random()*3,5,1+random()*3,4)
 for(let i=0;i<15;i++){
  const x=random()*52-26,y=9+random()*9
  for(let j=-1;j<=1;j++)rock(0xffffff,x+1.4*j,y,-18,2,j?.6:1.25,1.3).castShadow=false
 }
 function pine(x,z,h){
  shape(scene,new T.CylinderGeometry(.08,.13,h*.4,7),0x755042,x,h*.2,z)
  for(let i=0;i<3;i++)
   shape(scene,new T.ConeGeometry(h*(.25-.045*i),h*.5,8),[0x155557,0x1e7162,0x34916f][i],x,h*(.4+.18*i),z)
 }
 for(const s of [-1,1]){
  pine(s*3.25,-2.7,s<0?4.4:3.5)
  pine(s*4.25,-1.1,2.65)
  pine(s*2.55,-3.65,1.85)
  for(let i=0;i<10;i++)rock(i%2?0x8590a5:0xabb4b8,s*(2.55+random()*1.25),0,random()*4-3.6,.24+random()*.47,.12+random()*.38,.45)
 }
 for(let i=0;i<85;i++){
  const x=(random()>.5?1:-1)*(2.05+random()*2),z=random()*5.5-3.7
  for(let j=-1;j<=1;j++){
   const h=.09+random()*.23
   shape(scene,new T.ConeGeometry(.045,h,4),i%2?0x64932d:0x457d44,x+j*.05,h*.4,z).rotation.z=-j*.45
  }
  if(i%3===0)rock(i%2?0xffca37:0xfff8ec,x,.21,z,.082,.069,.082)
 }
 scene.add(new T.HemisphereLight(0xe3f2ff,0xffd3b3,1.5))
 const sun=new T.DirectionalLight(0xfff1da)
 sun.castShadow=true
 sun.shadow.mapSize.set(1536,1536)
 Object.assign(sun.shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:.1,far:24})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.012
 sun.shadow.bias=-.00025
 scene.add(sun)
 return {scene,sun,robot}
}
