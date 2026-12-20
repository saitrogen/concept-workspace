import * as T from 'three'

export function frame(camera,aspect,shot,angle){
 const pitch=T.MathUtils.degToRad(angle)
 const distance=5.7
 // Orbit the eye line. Shift the frame vertically to preserve perspective.
 camera.position.set(0,1.63+distance*Math.sin(pitch),distance*Math.cos(pitch))
 camera.lookAt(0,1.63,0)
 camera.aspect=aspect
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
