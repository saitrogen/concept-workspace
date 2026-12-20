import * as T from 'three'
import {buildScene} from './scene.js'

const $=selector=>document.querySelector(selector)
const canvas=$('canvas')
const status=$('#status')
const shots=['Close-up','Medium','Full','Wide']
let shot=2
const controls=Array.from(document.querySelectorAll('input'))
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
function frame(angle){
 const pitch=rad(angle)
 const distance=5.7
 // Orbit the eye line. Shift the frame vertically to preserve perspective.
 camera.position.set(0,1.63+distance*Math.sin(pitch),distance*Math.cos(pitch))
 camera.lookAt(0,1.63,0)
 camera.aspect=canvas.clientWidth/canvas.clientHeight
 const height=(y,z)=>((y-1.63)*Math.cos(pitch)-z*Math.sin(pitch))/
  (distance-(y-1.63)*Math.sin(pitch)-z*Math.cos(pitch))
 const top=Math.max(height(2.47,0),height(2.1,-.55))
 const bottom=Math.min(height(0,.49),height(0,-.33))
 const center=[height(1.62,.23), (top+height(.75,.35))/2,(top+bottom)/2,(top+bottom)/2][shot]
 const span=[1.08/distance,(top-height(.75,.35))*1.1,(top-bottom)*1.21,(top-bottom)*2.35][shot]
 const extent=Math.max(span,[1.64,1.84,1.95,3.5][shot]/distance/camera.aspect)
 camera.fov=2*T.MathUtils.radToDeg(Math.atan(extent/2))
 camera.updateProjectionMatrix()
 camera.projectionMatrix.elements[9]=2*center/extent
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
}

let renderer,world,pending=false
function update(){
 const [angle,bearing,power]=controls.map(el=>el.valueAsNumber)
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===shot))
 const level=angle===0?'Eye level':angle<0?'Low angle':'High angle'
 const source=['Front','Front left','Left','Back left','Behind','Back right','Right','Front right'][Math.round((360-bearing)/45)%8]
 const values=[level+(angle?' · '+Math.abs(angle)+'°':''),source+' · '+bearing+'°',power+'%']
 controls.forEach((input,i)=>{
  input.style.setProperty('--fill',100*(input.valueAsNumber-input.min)/(input.max-input.min)+'%')
  input.setAttribute('aria-valuetext',values[i])
  $('output[for='+input.id+']').textContent=values[i]
 })
 $('output[for=bearing]').insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" opacity=".3"/><path transform="rotate(${-bearing} 12 12)" d="M12 6v12m-4-4 4 4 4-4"/></svg>`)
 $('#caption').textContent=[shot?shots[shot]+' shot':shots[shot],level,power?source+' light at '+power+'%':'Ambient light only'].join('  ·  ')
 if(!world)return
 frame(angle)
 world.sun.position.set(7*Math.sin(rad(bearing)),6,7*Math.cos(rad(bearing)))
 world.sun.intensity=power*.032
 if(!pending){
  pending=true
  requestAnimationFrame(()=>{
   pending=false
   renderer.render(world.scene,camera)
   status.textContent='Live 3D'
   status.className='live'
  })
 }
}
$('form').oninput=update
$('#reset').onclick=()=>{$('form').reset();shot=2;update()}
try{
 renderer=new T.WebGLRenderer({canvas,antialias:true})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 world=buildScene()
 new ResizeObserver(()=>{
  renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
  update()
 }).observe(canvas)
 canvas.addEventListener('webglcontextlost',()=>{
  status.className=''
  status.textContent='3D paused. Reload to restore the scene.'
  world=null
 })
}catch(error){
 console.error(error)
 status.textContent='3D unavailable. Enable WebGL 2 and reload.'
 document.querySelectorAll('button,input').forEach(el=>el.disabled=true)
}
update()
