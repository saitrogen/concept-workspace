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

Current local scope covers interview framing, visual attention and a two-concept UI/UX pilot. See [independent gate records](validation.md) for revision status. The original 16-candidate deferral in 007 is superseded for these four image additions only. The other twelve remain queued. Approval to distribute is outstanding.
