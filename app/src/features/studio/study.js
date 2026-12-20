import * as T from 'three'
import {buildScene} from './scene.js'

import {byId} from '../../shared/library.js'
import {frame} from './camera.js'

const root=document.querySelector('#studio')
const $=selector=>root.querySelector(selector)
const canvas=$('canvas')
const status=$('#status')
const shots=['close-up','medium-shot','full-shot','wide-shot'].map(id=>byId.get(id).name.replace(' shot',''))
let shot=2
const controls=Array.from(root.querySelectorAll('input[type=range]'))
const rad=T.MathUtils.degToRad
const buttons=shots.map((name,i)=>{
 const button=document.createElement('button')
 button.type='button'
 const size=[2.2,1.32,.86,.49][i]
 button.innerHTML=`<svg viewBox="0 0 32 24" aria-hidden="true">
 <path d="M1 7V2h6m18 0h6v5M1 17v5h6m18 0h6v-5"/>
 <g transform="translate(16 ${i===3?10:4}) scale(${size})" fill="currentColor" stroke="none">
 <circle cy="3" r="3"/><rect x="-4" y="7" width="8" height="8" rx="2"/>
 <path d="M-3 14h2.5v6H-3zm3.5 0H3v6H.5z"/></g></svg>${name}`
 button.onclick=()=>{shot=i;update()}
 $('#shots').append(button)
 return button
})

const camera=new T.PerspectiveCamera(30,1,.05,110)
export function setCamera(index,angle){
 shot=index
 $('#angle').value={4:-15,5:0,6:30}[angle]
 update()
}

let renderer,world,homeRotation,pending=false
function update(){
 // Project the robot axis onto the third line at the current viewport width.
 if(activeLesson?.grid&&canvas.clientHeight){
  frame(camera,canvas.clientWidth/canvas.clientHeight,2,0)
  const guide=Math.min(1.5,Math.round(5.7/(3*camera.projectionMatrix.elements[0])*20)/20)
  activeLesson.values[1]=guide
  if(selectedPreset===1)$('#horizontal').value=guide
  syncLesson()
 }
 const [angle,bearing,power,horizontal,depth,rotation]=controls.map(el=>el.valueAsNumber)
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===shot))
 const level=byId.get(angle===0?'eye-level':angle<0?'low-angle':'high-angle').name
 const source=['Front','Front left','Left','Back left','Behind','Back right','Right','Front right'][Math.round((360-bearing)/45)%8]
 const values=[level+(angle?' · '+Math.abs(angle)+'°':''),source+' · '+bearing+'°',power+'%',horizontal.toFixed(2),depth.toFixed(2),rotation+'°']
 controls.forEach((input,i)=>{
  input.style.setProperty('--fill',100*(input.valueAsNumber-input.min)/(input.max-input.min)+'%')
  input.setAttribute('aria-valuetext',values[i])
  $('output[for='+input.id+']').textContent=values[i]
 })
 $('output[for=bearing]').insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" opacity=".3"/><path transform="rotate(${-bearing} 12 12)" d="M12 6v12m-4-4 4 4 4-4"/></svg>`)
 $('#caption').textContent=[shot?shots[shot]+' shot':shots[shot],level,power?source+' light at '+power+'%':'Ambient light only'].join('  ·  ')
 $('#thirds').hidden=!$('#grid').checked
 if(!world||!canvas.clientHeight)return
 frame(camera,canvas.clientWidth/canvas.clientHeight,shot,angle)
 world.robot.position.set(horizontal,0,depth)
 world.robot.rotation.y=homeRotation+rad(rotation)
 world.sun.position.set(7*Math.sin(rad(bearing)),6,7*Math.cos(rad(bearing)))
 world.sun.intensity=power*.032
 if(!pending){
  pending=true
  requestAnimationFrame(()=>{
   pending=false
   if(!world||root.hidden)return
   renderer.render(world.scene,camera)
   status.textContent='Live 3D'
   status.className='live'
  })
 }
}
const lessons={
 'rule-of-thirds':{
  intro:'Move the robot from the center to the right third. Hide the grid and compare the space on either side.',
  control:'horizontal',values:[0,.75],labels:['Center','Right third'],grid:true,
  question:'Which placement draws your eye to the lake? The camera stays fixed.'
 },
 'side-lighting':{
  intro:'Move the light from the front to the right, then behind the robot. Watch the shell and the shadow on the ground.',
  control:'bearing',values:[0,90,180],labels:['Front','Side','Back'],
  question:'Which surfaces get brighter? The light stays at the same height and power. Fill light stays on.'
 },
 'relative-size':{
  intro:'Move the robot closer. Compare the space above its antenna and below its feet.',
  control:'depth',values:[-1,.5],labels:['Farther','Closer'],
  question:'How much of the frame does it fill? Only the distance changes. The robot and camera settings stay the same.'
 }
}
const lessonPanel=document.createElement('aside')
lessonPanel.className='lesson-panel'
lessonPanel.hidden=true
$('form').prepend(lessonPanel)
let activeLesson, savedState, selectedPreset

function selectPreset(i){
 selectedPreset=i
 const input=$('#'+activeLesson.control)
 input.value=activeLesson.values[i]
 update()
 syncLesson()
}
function resetLesson(){
 $('form').reset()
 shot=2
 $('#grid').checked=!!activeLesson.grid
 selectPreset(0)
}
function syncLesson(){
 if(!activeLesson)return
 const value=$('#'+activeLesson.control).valueAsNumber
 lessonPanel.querySelectorAll('button').forEach((button,i)=>{
  button.setAttribute('aria-pressed',value===activeLesson.values[i])
  button.disabled=!world
 })
}

export function setLesson(id){
 activeLesson=lessons[id]
 lessonPanel.hidden=!activeLesson
 root.classList.toggle('guided',!!activeLesson)
 controls.forEach(el=>el.disabled=!world||!!activeLesson&&el.id!==activeLesson.control)
 buttons.forEach(button=>button.disabled=!world||!!activeLesson)
 if(!activeLesson){
  if(savedState){
   shot=savedState.shot
   controls.forEach((el,i)=>el.value=savedState.values[i])
   $('#grid').checked=savedState.grid
   savedState=null
   update()
  }
  return
 }
 savedState??={shot,values:controls.map(el=>el.value),grid:$('#grid').checked}
 const {intro,question,labels}=activeLesson
 lessonPanel.innerHTML=`<div class="lesson-kicker">Guided lesson</div>
  <h2>${byId.get(id).name}</h2><p>${intro}</p>
  <div class="lesson-options" role="group" aria-label="Compare settings"></div>
  <p>${question}</p><a href="#studio">Exit lesson →</a>`
 labels.forEach((label,i)=>{
  const button=document.createElement('button')
  button.type='button'
  button.textContent=label
  button.onclick=()=>selectPreset(i)
  lessonPanel.querySelector('.lesson-options').append(button)
 })
 resetLesson()
}
$('form').oninput=()=>{selectedPreset=null;update();syncLesson()}
$('#grid').oninput=update
$('#reset').onclick=()=>{
 if(activeLesson)return resetLesson()
 $('form').reset()
 $('#grid').checked=false
 shot=2
 update()
}
try{
 renderer=new T.WebGLRenderer({canvas,antialias:true})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 world=buildScene()
 homeRotation=world.robot.rotation.y
 new ResizeObserver(()=>{
  if(!canvas.clientHeight||!world)return
  renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
  update()
 }).observe(canvas)
 canvas.addEventListener('webglcontextlost',()=>{
  status.className=''
  status.textContent='3D paused. Reload to restore the scene.'
  world=null
  root.querySelectorAll('button,input').forEach(el=>el.disabled=true)
 })
}catch(error){
 console.error(error)
 status.textContent='3D unavailable. Enable WebGL 2 and reload.'
 root.querySelectorAll('button,input').forEach(el=>el.disabled=true)
}
update()
