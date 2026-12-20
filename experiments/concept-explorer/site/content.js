// Temporary gallery order. Related entries use their positions in this array.
const groups = [
  ['Shot size','shots','frame','How much of the person and the surrounding path can you see?'],
  ['Camera angle','angles','camera','Look at the horizon and how much sky or ground appears behind the person.'],
  ['Lighting','light','sun','Compare the shadow edges on her face and the light around her hair.'],
  ['Rendering style','styles','brush','Follow the edges of the jacket and the way the sky is built up.']
]
const items = [
 ['Close-up','Fills the frame with a face or a small detail.','The eyes and expression take priority. The coast becomes a blur. An even tighter view of just the eyes would be an extreme close-up.','A tight view alone cannot tell you how close the camera was.',[1,3]],
 ['Medium shot','Shows the subject from roughly the waist up.','You can read a face and still follow hand gestures. The jacket and a little of the landscape give context.','A shoulder-level crop is closer to a medium close-up.',[0,2]],
 ['Full shot','Frames the entire person from head to toe.','Notice the small margins above the head and below the shoes. This framing helps you read posture and movement.','A wide shot can also include the feet. Compare the space around the person.',[3,1]],
 ['Wide shot','Gives the surroundings more room in the frame.','The winding path, cliffs and sea show how the person fits into the landscape. Some guides call this a long shot.','A wide shot can establish a location, but it can serve other purposes too.',[2,0]],
 ['Low angle','Looks up at the subject from below.','The open sky and the underside of the chin help you recognize the upward view. This angle can suggest authority.','A low camera aimed straight ahead may give a different effect.',[5,6]],
 ['Eye level','Meets the subject at their eye height.','The view feels like standing opposite the person. Their eyes can look away from you, as they do here.','Eye height depends on the subject. A child and an adult can differ within one frame.',[4,6]],
 ['High angle','Looks down at the subject from above.','The ground fills the background and you can see the crown of the head. A high viewpoint can suggest vulnerability.','An overhead view is a more extreme case. The emotional reading depends on context.',[5,4]],
 ['Soft daylight','Creates gentle transitions between light and shadow.','Look for gradual changes across the cheeks. Clouds or a diffuser can spread daylight over a larger apparent area.','Soft shadows can still be dark. Look at the edge of the shadow to judge softness.',[8,9]],
 ['Golden hour','Brings warm, low sunlight near sunrise or sunset.','Notice the amber light on the face and the warm grass. The duration of these conditions varies with season and location.','A warm appearance alone cannot confirm when a picture was taken.',[9,7]],
 ['Backlighting','Places a light behind the subject as seen by the camera.','Look for the bright outline around the hair. Adding reflected light in front can bring back facial detail.','Backlighting can occur during golden hour. It can also work without a silhouette.',[8,7]],
 ['Photorealism','Makes an image look like a photograph.','Fabric texture, skin detail and believable shadows help the scene feel photographic. Here the term describes appearance.','The image could be painted or generated. Photorealism can also name an art movement.',[11,13]],
 ['Watercolor','Uses flowing washes of pigment and water.','Look at the sky wash and sharper coat edges. Wet paper can let color spread while dry paper allows precision.','This example imitates watercolor digitally. A real watercolor can also be photorealistic.',[10,12]],
 ['Pixel art','Builds shapes with deliberately placed pixels.','Look at the steps along the jacket and the grouped blocks of color in the hair. These shapes keep the silhouette readable.','Ordinary resizing can also look blocky. This illustration imitates the style.',[13,11]],
 ['Low-poly 3D','Uses relatively few polygon faces to build forms.','Look for the broad angular planes on the shoulders and face. Flat shading makes them easy to see.','Smooth shading can hide those planes. This simulated look cannot prove a mesh or polygon count.',[12,10]]
].map(([name,short,detail,note,related],i)=>({name,short,detail,note,related,i,g:i<4?0:i<7?1:i<10?2:3}))
