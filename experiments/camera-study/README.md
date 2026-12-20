# Camera and light study

From this directory run `npm ci` and `npm start` with Node, npm and Python 3 available. Open [Concept Workspace](http://127.0.0.1:4180/) in a WebGL 2 browser. The loopback server serves this directory including dependencies for local review only. No external service, AI generation or build step is needed. Run `npm test` in another terminal with Chrome installed.

## Visual review

1. Start at Full. Move the camera from low to high. Watch the horizon, visor and ground. Eye level uses the robot's eyes, with negative angles below. The lower limit keeps the camera above the ground.
2. Compare Full and Wide at one angle. The camera stays at the same distance from the eye line. The framing changes through field of view and a vertical shift. These presets illustrate a convention for this robot.
3. Move the light from left to right and watch the shadow move the other way. The SVG arrow points toward the source in plan view. Front is on the camera side. Both ends mean behind. The key light stays above the ground. At zero, the sky and ground fill and the luminous eyes remain. Percentages are relative to the starting key light.
4. Reset returns to full shot at eye level with the key at −45° and 100%.

The scene is stylized. Shadows use a limited area around the subject. Distant scenery, reflections and exposure are approximate. No claim about a real camera or light measurement follows from a preview.

## Origin and checks

Robot, vegetation, terrain, mountains and clouds are original procedural geometry authored in code for this project by Codex. The layer mark reuses the project's Explorer artwork. Shot icons and bearing indicator are inline SVG. No third-party artwork, generated bitmaps or real-world references are bundled. Three.js and its RoundedBoxGeometry addon use the [Three.js license](https://github.com/mrdoob/three.js/blob/dev/LICENSE). No external distribution review was performed.

Chrome passed at 1360 and 390 CSS pixels. The [checks](check.js) compare 12 views per width, lighting changes, independence at zero key intensity and reset. They check page errors, local requests, horizontal overflow and a simulated WebGL failure. Desktop and mobile layouts and angle extremes also received screenshot review. This does not test physical phones, other browsers, frame rate or learner recognition. Stop for owner visual review.
