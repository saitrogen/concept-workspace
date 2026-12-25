# From research to a reviewable concept

This checklist records [batch one](../specs/007-first-publication-batch.md). Publication here means inclusion in a tested local static build. [Public deployment](../app/README.md#deployment-after-owner-approval) has a separate approval gate.

## 1. Select a meaning

**Input** — [backlog](../research/image-composition-backlog.md), existing [records](../knowledge/concepts/), source evidence and owner scope.

Compare the meaning and examples with current names, aliases and controls. Confirm the distinction a learner should be able to explain. Check the source text, creator, section, URL, access date and limits. Preserve uncertainty about any indexed excerpts. Keep visual observations separate from verified setup and suggested exercises. Use paraphrases and review reuse rights separately.

**Output** — a bounded list of owner-approved meanings. The owner selected three of 19. The existing thirds overlay is an aid to one lesson. It has no separate concept record.

## 2. Edit and connect

Assign a unique stable ID once. Keep it when names or display order change. Write a short definition, explanation, distinguishing case, observable attributes and source records. Choose related IDs for a reason and check the reverse path where useful. Review the dialog as a learner. Check that each source supports the relevant claim. A working URL alone cannot establish that.

**Output** — records in the shared library, with no runtime dependency on research files. Use [knowledge instructions](../knowledge/AGENTS.md) for changes. The former numeric bookmark lookup is frozen. For this migration we also compared all 14 original names, explanations, notes, bookmark positions and related links with the [archived Explorer](../experiments/concept-explorer/site/content.js).

## 3. Choose the demonstration

Decide separately whether the existing Composer can describe and preview the choice. For this batch all three are available in Explorer and Studio only. None maps to a new coastal Canvas effect. Assign artwork in [presentation](../app/src/shared/presentation.js) and interactive behavior in [Studio](../app/src/features/studio/study.js). If a demonstration needs real imagery, clear and record it before use.

| Evidence | Comparison | What stays fixed | Editorial check |
| --- | --- | --- | --- |
| [Rule of thirds](../research/spatial-composition.md) | Center to right third using horizontal position | Depth, angle, framing and light | Turn off the guide. Does the space shift remain clear without implying an ideal placement? |
| [Side lighting](../research/lighting-color.md) | Bearing 0°, 90°, 180° | Elevation, power, fill, subject and camera | Look for changes on the shell and ground. Avoid promising a specific facial pattern. |
| [Relative size](../research/depth-layering.md) | Depth −1 to +0.5 | Robot dimensions, camera, light and rotation | Check the antenna and feet remain visible. Discuss the assumption of equal physical size. |

**Output** — one route per study, a free Studio state that survives a study, and three [credited stills](../assets/README.md). Capture from the reviewed scene and verify each still against its live setting.

## 4. Validate and hand off

The separate tester works from app/ and runs `npm test`, `npm run build` and `npm run test:static`. Review [catalog assertions](../app/tests/run.js) and [browser checks](../app/tests/workspace.js) as part of the change. Change expected counts only for approved additions. Check IDs and links, assets, provenance fields, saved data migration, Composer combinations, card navigation, comparison output, reset and graphics failure. Repeat on a subpath. A failed check returns to its owning step.

Sol opens the running site, inspects actual screenshots and reviews the cards and guided views on wide and narrow screens. Check legibility, framing, lesson accuracy and source destinations manually. Record limitations in the handoff. Update the roadmap, present local links and stop for owner review. The review output is app/dist/ and the accompanying source and evidence changes. Keep generated builds out of Git.

## Automation boundary

The tests already cover structure and key interactions. Possible later tools could flag similar names, verify source reachability, capture deterministic thumbnails and report visual differences. A human must resolve overlapping meanings, judge evidence quality and rights, select meaningful controls, approve the visuals and authorize distribution. No automatic ingestion or release was added.

## Reusable batch worksheet

Use these prompts for each [independent gate](../specs/008-knowledge-engineering.md). Keep research under research/, editable records in knowledge/concepts/ and representation code in app/. Use a source link instead of copying a record into the brief.

| Step and owner | Fill in or produce | Review condition |
| --- | --- | --- |
| 1 Researcher | Domain, learner decision, prior backlog, prerequisites, excluded cases | A bounded group teaches one transferable task |
| 2 Researcher | Author or publisher, title, section, URL, date, retrieval method, claim, exceptions, rights | Read primary text. Record inaccessible sections and contradictions. Never store tokens or private settings |
| 3 Researcher | Candidate name, paraphrase, observable example, counterexample | Separate sourced facts, interpretation and unknown setup |
| 4 Knowledge editor | Existing IDs, synonyms, same-word alternatives, merge or split reason | Compare examples and exclusions across domains. Escalate disputed identity to Ashiqu |
| 5 Knowledge editor | Attribute name, scope, value, related ID and teaching rationale | Keep local conventions local. Related is a navigation suggestion. Add reverse links only when useful |
| 6 Knowledge editor | One concept file using the record guide below | Check plain text, IDs, links, source scope and dates |
| 7 Visualization author | Still, diagram, live scene, real reference or text, and separate Composer decision | Use the least complex faithful example |
| 8 Visualization author | Prediction, independent variable, fixed controls, labeled outcomes, nonvisual equivalent | Compare both states. Check small screens and engine failure |
| 9 Media reviewer | Creator, original URL, rights, date, edits, generation status, intended reuse | Record in assets. Hold unverified media for owner review |
| 10 Integrator and separate tester | Astra registers catalog and artwork. Tester authors and executes checks for routes, bookmarks, controls and build | Check dev and nested static output. Preserve earlier capabilities |
| 11 Independent Sol session | Original request, prewritten criteria, source references, frozen candidate | Follow [independence rules](../AGENTS.md#permanent-independent-acceptance). Inspect desktop and mobile renders. Record revision, visual observations, defects and verdict |
| 12 Ashiqu | Accepted revision, rights status, outstanding limitations, release target | PASS enables local handoff. Require explicit public approval separately |

### Provisional record guide

Use the [working model](conceptual-model.md) and an existing [concept file](../knowledge/concepts/text-contrast.json) as templates. For each meaning use id (permanent lowercase slug, same as the file name), name, aliases, meaning, everyday (phrases people say), uses, links (type, target ID and reason), sources (source ID, cited part and accessed date YYYY-MM-DD) and stage. Each use names its area, category and place, with detail (local application), note (distinction or exception) and attributes (named local properties with plain-text values). Keep name and meaning independent of controls. Area membership comes from uses. A phrase is optional image prompt copy. The original coastal records cite an evidence note instead of sources. Keep their [source map](../research/coverage.md) until reviewed individually. Never infer eligibility from a phrase, category or representation.

## Transfer findings and repeatable tasks

The [interview and attention studies](../research/spatial-composition.md) and [UI pilot](../research/ui-color.md) all fit one existing record per meaning. IDs, local attributes, related links, source dates, discovery, saves and the two-state diagram interface transfer directly. In both domains, ask learners to predict a change and explain what stayed fixed. Each pilot uses original diagrams, so neither demonstrates a new rights-clearance workflow for third-party imagery.

Image placement uses geometric invariants. A bird crossing the tower showed that nominally fixed geometry can still be visually obscured. UI/UX adds a different invariant. Recompute the gray ratio for the actual label and check that adding status words preserves the dots. A numerical threshold cannot tell us whether words communicate a status. A lighting preset, crop, simulated medium or image prompt has no role in either UI lesson. Keep these capabilities explicit. Both pilots are visual and do not establish support for a nonvisual domain or shared cross-domain applications.

### Task briefs to copy

- **Research** — Given [domain], [learner decision], [scope] and [existing IDs], check the evidence first. Retrieve missing primary sections with Firecrawl. Return dated claim-to-source notes, counterexamples, rights and uncertainty. Record access failures and use a verified alternative. Keep raw responses and private settings out of the repository.
- **Knowledge construction** — Given [notes] and [selected meanings], compare existing definitions and counterexamples. Explain splits or merges, choose stable IDs and supply one record per meaning. Report questions for Ashiqu before resolving contested meanings.
- **Representation** — Given [ID] and [learning outcome], pick the smallest faithful medium. List the controlled variable, fixed elements and a misleading near miss. Supply original or cleared artwork, state labels, text equivalents and a separate eligibility decision.
- **Test author** — Given [criteria] and [candidate], design tests independently. Edit checks only. Run the [development and nested production checks](../app/README.md#checks-and-static-build). Return environment, observed outcomes and reproduction steps to Astra. Freeze the candidate including tests.
- **Independent validator** — In a fresh context give Sol [original requirements], [criteria], [source references], [revision] and [local URLs]. Keep earlier findings and test outcomes out. Derive separate black-box tests, inspect actual desktop and mobile renders of both states, and check accuracy and regressions. Return revision, observations, screenshot locations, gaps and PASS, FAIL or BLOCKED. For a failure give the steps, expected result, actual result and learner impact. Recheck the corrected revision independently.

### Automation after two domains

The tester owns `npm run check:catalog` in app/. The two browser suites run it too. These checks can reject malformed records, duplicate concept IDs, invalid relationship targets, missing representations and invalid dates. Domain tests can protect exact examples such as skyline clearance and label contrast. Browser tests check routing, saved selections and runtime isolation under a nested base. Keep source validity, semantic overlap, visual quality, intent, exceptions and permission decisions under human review. A URL format check cannot verify source text. Next automate a candidate diff of added IDs, changed evidence and affected lessons only if repeated review makes that work costly.
