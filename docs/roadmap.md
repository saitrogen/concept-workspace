# Roadmap

The [product memo](product-memo.md) governs scope. This roadmap tracks delivery rather than reproducing product requirements.

| Brick | Deliverable | State | Dependency |
| --- | --- | --- | --- |
| 00 | Project foundation | Delivered and versioned | Product memo |
| 01 | Concept library | 01B provisionally accepted. 01C paused | 00 |
| Prototype 01 | [Concept Explorer](../experiments/concept-explorer/README.md) | Direction validated, preserved | 01B working model |
| Prototype 02 | [Concept Composer](../specs/002-prototype-composer.md) | Direction validated, preserved | Prototype 01 |
| Application foundation | [Camera and light study](../experiments/camera-study/README.md) | Archived after integration | Both prototypes |
| Unified application | [Client-side workspace](../app/README.md) | Functionality and visual direction accepted | Foundation and both prototypes |
| Repository readiness | [Organization and delivery](../specs/005-repository-readiness.md) | Local checks passed. Owner approved a public GitHub repository. Pages deployment pending | Unified application |
| Knowledge expansion | [Image composition research](../specs/006-image-composition-expansion.md) | [Prioritized candidates](../research/image-composition-backlog.md) with first three approved | Unified application and 01A evidence |
| First publication batch | [Three Studio studies](../specs/007-first-publication-batch.md) and [workflow](concept-publication.md) | Local integration for visual review. Remaining 16 deferred | Knowledge expansion |
| 02 | Production visual explorer | Planned | 01 |
| 03 | Composition workspace | Planned | 02 |
| 04 | Export functionality | Planned | 03 |
| 05 | User validation | Planned | 04 |
| 06 | Curated artifact inspector | Future | Evidence from 05 |
| 07 | Second domain (proposed: UI/UX) | Future | Evidence from 05 and 06 |

Bricks 1–5 form the first release candidate. Use the acceptance conditions listed in the memo and elaborate them in each brick's specification before implementation.

## Brick 00 handoff

- [x] Preserve the product memo.
- [x] Establish documentation, specification, knowledge, asset and experiment boundaries.
- [x] Add agent guidance and naming conventions.
- [x] Draft the first specification outline.
- [x] Initialize and commit Git in the owner's local environment.
- [x] Review research findings before schema approval.

## Brick 01 phases

| Phase | Deliverable | Gate |
| --- | --- | --- |
| 01A | Pilot research and evidence report | Approved for progression to 01B |
| 01B | [Conceptual knowledge model](conceptual-model.md) and [validation](model-validation.md) | Provisionally accepted for prototyping |
| 01C | Schema, format, sample records and validation plan | Explicit schema approval |
| 01D | Validated initial 14 concept records | Acceptance checks and review |

Public repository approval does not include website deployment. Production milestone acceptance and 01C remain separate decisions. Prototype feedback will inform the model and eventual schema proposal. Production Brick 02 remains planned. The [01A report](../research/findings.md) and 01B review documents retain their historical status. See the [decision log](decision-log.md) for later decisions.

## Local knowledge engineering checkpoints

[008](../specs/008-knowledge-engineering.md) opens an early bounded UI/UX pilot after independent acceptance of the foundation and image batches. This changes the order for the pilot only. It does not authorize a full second product domain, Brick 01C or distribution. Use the [revised queue](../research/image-composition-backlog.md#local-expansion-queue-after-the-first-three) for the remaining candidates.

[009](../specs/009-area-organization.md) sorts both catalogs under one rule and rebuilds Explorer around it. Four further areas appear as drafts without concepts. Filling them needs separate approval.

[010](../specs/010-knowledge-growth.md) sets how the library grows across areas. The owner approved it. Steps 1 and 2 passed independent review and wait for the owner's review.

[011](../specs/011-ui-parts.md) fills the first UI/UX group of 12 parts. The [project board](https://github.com/users/saitrogen/projects/11) holds the current state and the order of later areas.

[014](../specs/014-moving-entries.md) turns the app into the moving dictionary: 77 entries in Motion, Film, Behavior, Image composition and UI/UX, 63 of them moving, all with words to copy. It passed [independent review](validation.md#014-moving-entries-25-december-2026) and waits for the owner's review. This early work does not complete production Bricks 02 to 07.

Earlier local scope covered interview framing, visual attention and a two-concept UI/UX pilot. See [independent gate records](validation.md) for revision status. The original 16-candidate deferral in 007 is superseded for these four image additions only. The other twelve remain queued. Approval to distribute is outstanding.

[015](../specs/015-road.md) is the road that lets agents add entries without a person at each step. With it, UI/UX grew by 24 entries in Layout, Actions and Entry, and the library holds 101 concepts. See the [validation register](validation.md#015-the-road-and-24-uiux-entries-26-december-2026) for the state of its review. On 26 December 2026 the owner paused new content. Software engineering, Reasoning, Business and Game development come next in that order, when the owner opens them again.
