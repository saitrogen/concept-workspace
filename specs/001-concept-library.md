# Brick 01 — Concept library

**Status:** 01A approved for progression. [01B model](../docs/conceptual-model.md) provisionally accepted. [Prototype 01](../experiments/concept-explorer/README.md) awaits visual feedback before 01C. 01C and 01D remain pending.  
**Prerequisite:** Brick 00.  
**Authority:** [Product memo](../docs/product-memo.md).

## Objective

Establish a minimal reusable representation of concepts that supports discovery now and can support inspection and composition later, without tying the concept definitions to a particular renderer or web framework.

## Scope

Create validated records for the initial 14 image-composition concepts in the [domain index](../knowledge/domains/image-composition/README.md).

The first user of the deliverable is the developer or content editor who needs to browse, read, update and validate the library. The actual visual explorer is Brick 02.

## Candidate data contract (not yet approved)

A concept record should be able to represent:

- Stable ID, canonical name and optional aliases.
- Domain and category membership.
- Concise definition.
- Examples with captions and provenance; planned examples may be described before their assets exist.
- Optional deeper explanation or practical application.
- Related concepts and distinctions when applicable.
- Composition role or capability, if applicable.

Resolve the distinction between concept, category, attribute, preset and renderer-specific configuration before deciding field types and required fields. Allow cross-category and cross-domain relationships where justified without introducing an elaborate universal ontology.

The format, exact keys, constraints, relationship types and validation tool are decisions to make in the design review rather than silently assume in implementation.

## Deliverables

1. Approved schema and content conventions.
2. Fourteen structured records with accurate explanations and example specifications.
3. A validation procedure and tests for relevant field constraints and links.
4. Instructions for adding or editing a concept.
5. Decision-log and roadmap updates.

Visual assets may be planned initially, but must not be represented as available until they exist and have appropriate provenance.

## Acceptance criteria

- [ ] Exactly the 14 planned initial concepts are represented, unless a scope change is approved.
- [ ] Every record has a unique stable ID and a concise definition.
- [ ] Category membership matches the approved domain model.
- [ ] Records use the same validated structure; missing optional fields are handled deliberately.
- [ ] Internal relationship references resolve; invalid references and duplicate IDs are detected.
- [ ] Example specifications make comparisons meaningful by controlling unrelated attributes.
- [ ] A concept can be read independently of a UI component or renderer.
- [ ] A reviewer can add a new concept following the documented process.
- [ ] Automated checks run successfully and limitations are recorded.

## Exclusions

No production UI, database, image generation integration, automatic artifact recognition or second-domain production dataset. Do not create the full composition engine as part of this brick.

## Phase gates

01A: collect and review pilot evidence using [the research brief](../research/README.md). 01B: propose logical entities, domain applications and relationship semantics based on evidence. Between 01B and 01C, test the working model through isolated prototypes and stop for owner review. 01C: propose and obtain explicit approval for the schema and validation plan. 01D: implement and validate the original 14 records. Stop at each review gate.

## Before implementation

Propose a minimal schema, 2–3 representative concept records (including a lighting preset), the content format and validation plan. Explain assumptions and trade-offs, and obtain product-owner approval before implementing the corpus.
