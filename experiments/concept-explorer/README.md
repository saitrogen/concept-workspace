# Prototype 01 · Concept Explorer

**Awaiting visual feedback.** Can a beginner recognize a difference, find its name and compare alternatives using one coastal scene? Try comparing full and wide shots, then follow a lighting card to a related concept. Check whether the pictures explain the difference before reading the description.

From this directory run `python3 -m http.server 4173 --bind 127.0.0.1 --directory site` and open [Concept Explorer](http://127.0.0.1:4173/). Only the static site directory is served. No package installation is needed. Bookmarks use browser storage for this origin. Their temporary array positions can change if the gallery is reordered. Compare shows the whole category even when search or Saved filters the cards.

[Content](site/content.js) is a disposable summary of the research and [working model](../../docs/conceptual-model.md). Related links are editorial comparisons. They do not establish universal semantic rules. The examples show intended appearances. None verifies camera settings, materials or geometry.

## Illustration provenance

Created for this local prototype on 21 December 2026 by OpenAI image generation, directed by Codex. All four PNGs are AI-generated contact sheets. The first was generated from text describing a fictional adult hiker in a yellow jacket on a coastal path. Each subsequent sheet used the first as its visual reference. CSS displays quadrants in reading order. No research photos, third-party image downloads or Pinref assets were used.

| Original file | Visible panels | Text and comparison basis |
| --- | --- | --- |
| [shots.png](site/images/shots.png) | Close-up, medium, full, wide | [Camera notes](../../research/evidence/camera.md#shot-size) |
| [angles.png](site/images/angles.png) | Low, eye level, high. Fourth panel unused. | [Angle notes](../../research/evidence/camera.md#camera-angle) |
| [light.png](site/images/light.png) | Soft daylight, golden hour, backlighting. Fourth panel unused. | [Lighting notes](../../research/evidence/lighting.md) |
| [styles.png](site/images/styles.png) | Photorealism, watercolor, pixel art, low-poly 3D | [Style notes](../../research/evidence/styles.md) |

These are approximate visual examples. Pose, facial features, cropping and landscape details vary between panels. The shot sizes were generated together rather than cropped from one exposure. The logo and interface icons are original inline SVG drawn for this experiment. Use is scoped to local review. External distribution rights have not been assessed.

## Check results

Chrome at 1440 and 390 CSS pixels passed the 14-card walkthrough, including related links, expandable details, category comparison and Escape. Category counts were 4, 3, 3 and 4. Search, bookmarking across reload, removal and empty-state reset passed. No participant recognition test has occurred. Stop for owner feedback before revising the prototype or starting schema work.
