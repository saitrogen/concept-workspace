# Decision log

Status vocabulary: **accepted**, **proposed**, **open**, **superseded**.

| ID | Status | Decision / rationale | Consequence |
| --- | --- | --- | --- |
| D-001 | Accepted | Use the approved v0.1 product memo as the product-intent baseline. | Product scope changes require explicit review. |
| D-002 | Accepted | Deliver Brick 00 as a scaffold ZIP before application implementation. | Git initialization and commit can happen locally after extraction. |
| D-003 | Proposed | Start with the 14 image-composition concepts specified in the memo. | Provides a small dataset to test the first interaction. |
| D-004 | Accepted | Use a shared concept library across Explore, Inspect and Compose. | Separate concept definitions from domain-specific behavior. |
| D-005 | Proposed | Use portable Markdown documentation and relative links. | Documentation is readable with text tools and Obsidian. |
| D-006 | Open | Choose concept record format and schema in Brick 01. | No production data format is committed yet. |
| D-007 | Open | Select the implementation stack when relevant requirements are understood. | No framework, database or rendering service is preinstalled. |
| D-008 | Accepted | Research precedes schema finalization; use representative evidence to test the model. | Separate research from approved records; review before modeling and implementation. |
| D-009 | Accepted | Concept identity is independent of domain membership; a concept may have multiple domain associations. | Avoid duplicate meanings; investigate domain-specific applications and distinct senses. |
| D-010 | Accepted | The owner approved [01A research](../research/findings.md) for progression to 01B. | Use the pilot as evidence for conceptual modeling. The release scope stays unchanged. |
| D-011 | Superseded | [The 01B model](conceptual-model.md) separates transferable meanings, domain uses and claims about particular cases. | See D-012 for provisional adoption. Original review scope included identity, multiplicities, semantic links and evidence requirements against the [competency checks](model-validation.md) before authorizing 01C. |
| D-012 | Accepted | The owner provisionally accepted [01B](conceptual-model.md) as the working model to test through prototypes. Supersedes the pending review in D-011. | Model details remain revisable. Production schema approval is still pending. |
| D-013 | Accepted | Test discovery and comparison in [Prototype 01](../experiments/concept-explorer/README.md) before 01C to obtain visual feedback. | Isolate provisional content and assets. Stop for visual review. No production stack, schema or later feature is authorized. |
| D-014 | Accepted | The owner authorized [Prototype 02](../specs/002-prototype-composer.md) within the Explorer site to test responsive composition before schema design. | Extend D-013 with a local preview and copyable prompt only. Preserve Explorer and pause for visual review. Production Bricks 02–04 remain pending. |

When adding a decision, include an ID, status, decision, rationale and consequence. Mark replaced decisions as superseded and link the replacement; avoid rewriting historical rationale. An open or proposed item does not authorize implementation.
