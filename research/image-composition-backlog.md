# Image Composition Knowledge Expansion

**Owner review · 21 December 2026 · 19 candidates.** Start with **rule of thirds, side lighting and relative size**. Each teaches a different decision with a control already in Studio. A learner can predict a change, make it, then explain what stayed fixed. No new media, renderer or runtime service is needed for those comparisons.

## Evidence and ranking

The following source notes contain definitions, examples, authors, retrieval limits and rights notes. The area codes below link each row to the corresponding bold term or section.

| Code | Evidence and classification | Count |
| --- | --- | --- |
| S | [Spatial composition](spatial-composition.md) · placement, attention and margins | 5 |
| O | [Optics and lenses](optics-orientation.md) · lens property, angular coverage and focus | 3 |
| L | [Lighting](lighting-color.md) · source direction and portrait patterns | 3 |
| C | [Color theory](lighting-color.md) · hue relationships | 2 |
| R | [Camera orientation](optics-orientation.md) · viewing-axis roll and frame format | 2 |
| D | [Depth and layering](depth-layering.md) · arrangement and pictorial depth cues | 4 |

Firecrawl cloud search was disabled. We used web search and Firecrawl link extraction for discovery, then checked article text with Firecrawl where available. For example, the [Adobe overview](https://www.adobe.com/creativecloud/photography/discover/photo-composition.html) led to the thirds and shallow-focus lessons. Indexed excerpts have lower confidence than full pages. Recheck them before publication. The sample favors English-language instructional material. It establishes terminology and examples, with no learner outcome measurements. No external images were acquired. For future reuse, follow the [asset record](../assets/README.md).

**How to read the ranking.** All priorities, teaching judgments, links to the existing catalog and proposed demonstrations below are our interpretation. Rank favors clear, transferable lessons that isolate one change with existing controls. Next come guided observations and small changes. Later items require new controls, content or optical assumptions. Ties favor fewer dependencies. High value means a foundational distinction. Focused value means a narrower application. Studio fit indicates current capability, a needed change, or a poor match. Reference need applies to the stated teaching goal. Optional images help transfer the lesson. Required images supply evidence the proposed illustration cannot show.

## Prioritized candidates

| Rank | Concept | Educational value and existing connection | Procedural comparison | Three.js Studio fit | Curated imagery |
| --- | --- | --- | --- | --- | --- |
| 1 | S · Rule of thirds | High. Separate placement from full shot framing. | Strong. Compare center and third with a grid. | Ready. Horizontal position and grid. | Optional, centered counterexample |
| 2 | L · Side lighting | High. Distinguish direction from soft daylight and compare backlighting. | Strong. Sweep the key from front to side. | Ready. Light bearing, fixed fill. | Optional, textured object |
| 3 | D · Relative size | High. A smaller subject in a wide shot need not be farther away. | Strong. Move the same object in depth at fixed framing. | Ready for sequential comparison. | Optional, two equal objects |
| 4 | D · Layering | High. Identify what a wide shot includes beyond the subject. | Strong. Locate near ground, lake and ridges. | Existing scene. Verify visibility at each angle. | Optional, landscape |
| 5 | S · Speaking room | Focused. Compare medium shot interview compositions. | Strong. Turn a subject and swap margins. | Position and yaw available. Robot facing is a proxy for speech. | Recommended, interview pair |
| 6 | S · Negative space | High. Distinguish low detail from merely choosing a wide shot. | Strong with simple shapes on quiet and busy fields. | Partial. Lake and terrain can compete for attention. | Recommended, silhouette pair |
| 7 | O · Angle of view | High. Explain coverage behind close-up and wide shot. | Strong. Draw two viewing cones from one point. | Derived field of view exists. Isolate it from vertical framing shifts. | Optional, fixed-position crops |
| 8 | R · Dutch angle | High. Separate a sloping horizon from high and low angles. | Strong. Roll one level view around its viewing axis. | Add roll after camera aim. Check frame edges. | Optional, level and rolled pair |
| 9 | R · Frame orientation | High. Compare horizontal and vertical full shots. | Strong. Show two crop masks over one view. | Add controlled aspect choice. Resizing currently reframes. | Optional, same scene twice |
| 10 | S · Headroom | High. Compare top margins in a medium shot at eye level. | Strong. Shift crop vertically at fixed scale. | Needs independent offset and a defined head landmark. | Recommended, portrait crops |
| 11 | D · Occlusion | High. Explain depth order in a full shot. | Strong. Slide a near shape across a farther one. | Needs a repeatable foreground overlap. | Optional, street scene |
| 12 | D · Atmospheric perspective | High. Separate distance cues from focus in a wide shot. | Good approximation. Vary haze at fixed geometry. | Fog already exists at fixed density. Needs comparison states. | Recommended, documented landscape |
| 13 | C · Complementary scheme | High. Separate palette from watercolor or other style. | Strong. Show opposite swatches on a named wheel. | Prefer SVG. Lit materials alter displayed colors. | Optional, accent in a painting |
| 14 | C · Analogous scheme | High. Compare neighboring hues within the same pixel art style. | Strong. Reuse the wheel and change only hue selections. | Prefer SVG. No palette control. | Optional, limited palette |
| 15 | S · Leading lines | High. Connect attention to placement in a wide shot. | Strong. Redirect a path toward or away from the subject. | Needs controlled path geometry or a diagram. | Recommended, road and gesture |
| 16 | O · Focal length | High. Explain why a close-up cannot identify a lens. | Strong with stated format. Compare fixed position and matched framing. | Needs format convention and a separate camera-distance comparison. | Recommended, documented lens pair |
| 17 | O · Depth of field | High. Separate selective sharpness from close-up framing. | Partial. Diagram the sharp zone before simulating blur. | No focus or aperture model. | Required for real blur comparison with recorded settings |
| 18 | L · Split lighting | Focused. Compare the facial division with a backlit outline. | Partial. Diagram key and face directions. | Poor for portrait detail. Robot shading and fill limit the pattern. | Required for portrait recognition |
| 19 | L · Rembrandt lighting | Focused. Identify cheek illumination independent of golden hour color. | Partial. Diagram a possible setup. | Poor. No nose casting a shadow onto a cheek. | Required, documented portrait and near miss |

## First batch for approval

Use the existing Studio with short guided comparisons. Begin each exercise with Reset, full shot, eye level and default subject rotation. Leave unrelated controls unchanged. These are proposed review checks.

1. **Rule of thirds.** Enable the grid. Move the robot from center toward the right vertical guide. Toggle the overlay off. Can the learner explain how the available space changed while the framing preset stayed fixed? A guide is a placement option. There is no correct score.
2. **Side lighting.** Keep intensity at 100%. Compare bearing 0° with +90°, then 180° for backlighting. Look for changes on the shell and ground. Ask which change came from direction. The key remains above the subject and hemisphere fill remains on. A side bearing cannot guarantee a split portrait.
3. **Relative size.** Compare depth −1.00 and +0.50. Ask which version occupies more frame height and why. Reveal that the same robot moved. In an unknown photograph, physical size and camera framing may also differ. This compares two moments. Simultaneous comparison would need another object or view.

**Feasibility check.** We projected the current robot mesh vertices using [scene geometry](../app/src/features/studio/scene.js) and the [camera function](../app/src/features/studio/camera.js) at aspect ratios 1.52 and 1.15. The two depth settings occupied about 69% and 91% of frame height at both ratios. All projected vertices stayed within the frame. At depth zero, horizontal +0.75 and +0.60 respectively placed the robot center line near 66% of frame width. Use the visible grid because aspect can vary. The [control code](../app/src/features/studio/study.js) confirms the light path and intensity mapping. These are geometry and code checks. Visual clarity and learning outcomes still need review.

## Boundaries and decisions

- Checked all 19 against the [14 active names and descriptions](../knowledge/domains/image-composition/catalog.json) and [earlier probes](coverage.md). The grid already exists as a tool. Give it one explanation. Keep Dutch tilt as an alias, horizontal and vertical as frame choices, and foreground through background as roles in one arrangement. Keep split and Rembrandt as examples under portrait lighting until independent lessons have evidence. Color-wheel opposition does not establish luminance contrast.
- Focal length is a lens property. Angle of view is the angular span captured along a specified axis. Teach them together with the format stated. Depth of field concerns acceptable sharpness. Layering and occlusion work even when everything is sharp. Lighting direction can coexist with a time of day or softness.
- **Recommended integration after approval.** Start with instructions beside existing Studio controls, using the shared catalog for any approved concept text. Preserve existing positions. Before adding records, separate Studio-only material from the four selectable groups. The [library](../app/src/shared/library.js) flattens every group, [Composer](../app/src/features/composer/composer.js) builds controls for all groups but emits four clauses, and [checks](../app/tests/run.js) expect 14 entries and comparison sheets. A blind append would break those assumptions. Keep the existing 14 selectable choices and test saved positions, prompt output, reset, narrow screens and static subpath delivery. No backend or new dependency is indicated.
- **Owner decision.** Approve the three guided lessons first, or require Explorer cards at launch. Cards would also require comparison assets, provenance and a destination for concepts without a Composer choice. No catalog, application, schema or deployment changes are authorized by this list.

## Local expansion queue after the first three

[008](../specs/008-knowledge-engineering.md) authorizes selection of coherent local batches. The original ranking above remains the research record. This implementation order weighs shared cost and missing evidence more heavily. Each row lists candidates in teaching order.

| Priority | Candidates | Educational dependency and decision |
| --- | --- | --- |
| A | Headroom, speaking room | High practical value together. Compare vertical and facing margins after medium shot. Low cost with one original profile and independent translations. Interview context avoids inferring speech from a robot. |
| B | Negative space, leading lines | Extend placement to two ways of guiding attention after thirds. High transfer value. Low cost with controlled SVG detail and direction. Avoid measuring gaze. |
| Next | Layering, occlusion, atmospheric perspective | High value after relative size. Moderate cost for stable depth planes and independent overlap or haze. Recheck the Met and UBC excerpts. |
| Next | Frame orientation, Dutch angle | Frame shape before roll. High value for distinguishing orientation from camera elevation. Moderate cost for masks and edge treatment. |
| Later | Complementary scheme, analogous scheme | Useful pair once wheel convention and adjacent hue examples are verified. Small diagram cost, additional color-model review. |
| Later | Angle of view, focal length, depth of field | High value but coupled assumptions. Specify format and fixed viewpoint first. Verify lens guidance and obtain settings for focus examples. High cost. |
| Hold | Split lighting, Rembrandt lighting | Narrower recognition task after side lighting. Require documented portraits, near misses and rights review. High acquisition cost. |

A and B add two distinct teaching tasks beyond the existing Studio lessons. Stop there to test whether the process transfers. Remaining rows are planning options.
