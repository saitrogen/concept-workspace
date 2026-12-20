# From research to a reviewable concept

This checklist records [batch one](../specs/007-first-publication-batch.md). Publication here means inclusion in a tested local static build. [Public deployment](../app/README.md#deployment-after-owner-approval) has a separate approval gate.

## 1. Select a meaning

**Input** — [backlog](../research/image-composition-backlog.md), existing [catalog](../knowledge/domains/image-composition/catalog.json), source evidence and owner scope.

Compare the meaning and examples with current names, aliases and controls. Confirm the distinction a learner should be able to explain. Check the source text, creator, section, URL, access date and limits. Preserve uncertainty about any indexed excerpts. Keep visual observations separate from verified setup and suggested exercises. Use paraphrases and review reuse rights separately.

**Output** — a bounded list of owner-approved meanings. The owner selected three of 19. The existing thirds overlay is an aid to one lesson. It has no separate concept record.

## 2. Edit and connect

Assign a unique stable ID once. Keep it when names or display order change. Write a short definition, explanation, distinguishing case, observable attributes and source records. Choose related IDs for a reason and check the reverse path where useful. Review the dialog as a learner. Check that each source supports the relevant claim. A working URL alone cannot establish that.

**Output** — records in the shared catalog, with no runtime dependency on research files. Use [knowledge instructions](../knowledge/AGENTS.md) for changes. The former numeric bookmark lookup is frozen. For this migration we also compared all 14 original names, explanations, notes, bookmark positions and related links with the [archived Explorer](../experiments/concept-explorer/site/content.js).

## 3. Choose the demonstration

Decide separately whether the existing Composer can describe and preview the choice. For this batch all three are available in Explorer and Studio only. None maps to a new coastal Canvas effect. Assign artwork in [presentation](../app/src/shared/presentation.js) and interactive behavior in [Studio](../app/src/features/studio/study.js). If a demonstration needs real imagery, clear and record it before use.

| Evidence | Comparison | What stays fixed | Editorial check |
| --- | --- | --- | --- |
| [Rule of thirds](../research/spatial-composition.md) | Center to right third using horizontal position | Depth, angle, framing and light | Turn off the guide. Does the space shift remain clear without implying an ideal placement? |
| [Side lighting](../research/lighting-color.md) | Bearing 0°, 90°, 180° | Elevation, power, fill, subject and camera | Look for changes on the shell and ground. Avoid promising a specific facial pattern. |
| [Relative size](../research/depth-layering.md) | Depth −1 to +0.5 | Robot dimensions, camera, light and rotation | Check the antenna and feet remain visible. Discuss the assumption of equal physical size. |

**Output** — one route per study, a free Studio state that survives a study, and three [credited stills](../assets/README.md). Capture from the reviewed scene and verify each still against its live setting.

## 4. Validate and hand off

From app/ run `npm test`, `npm run build` and `npm run test:static`. Review [catalog assertions](../app/tests/run.js) and [browser checks](../app/tests/workspace.js) as part of the change. Change expected counts only for approved additions. Check IDs and links, assets, provenance fields, saved data migration, Composer combinations, card navigation, comparison output, reset and graphics failure. Repeat on a subpath. A failed check returns to its owning step.

Run `npm run dev`. Review the cards and guided views on wide and narrow screens. Check legibility, framing, lesson accuracy and source destinations manually. Record limitations in the handoff. Update the roadmap, present local links and stop for owner review. The review output is app/dist/ and the accompanying source and evidence changes. Keep generated builds out of Git.

## Automation boundary

The tests already cover structure and key interactions. Possible later tools could flag similar names, verify source reachability, capture deterministic thumbnails and report visual differences. A human must resolve overlapping meanings, judge evidence quality and rights, select meaningful controls, approve the visuals and authorize distribution. No automatic ingestion or release was added.
