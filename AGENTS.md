# Agent instructions

## Purpose

Help the product owner build Concept Workspace incrementally. The product combines concept discovery (Explore), contextual identification (Inspect) and intent composition (Compose).

## Required context

Before non-trivial work, read:
- [Product memo](docs/product-memo.md): product intent, principles and first-release boundaries.
- [Roadmap](docs/roadmap.md): active brick and dependencies.
- [Architecture](docs/architecture.md): agreed boundaries and open technical decisions.
- [Decision log](docs/decision-log.md): approved decisions and proposals.
- The specification for the requested brick in `specs/`.

Use [Glossary](docs/glossary.md) for internal vocabulary and [Knowledge guidance](knowledge/README.md) for content tasks. Read only additional files relevant to the current assignment.

## Authority and workflow

- Follow the product owner's latest explicit instructions. If they change an existing product decision, record that change; do not silently rewrite the memo.
- Treat the memo as product intent, the decision log as the record of resolved choices and the current specification as the implementation contract.
- Draft proposals and unresolved questions are not approved requirements.
- If documents conflict materially, point out the conflict and resolve it with the product owner.
- Work on one authorized brick at a time: define, specify, plan, implement, validate, commit.
- Before implementation, present a brief plan, anticipated file changes and any decisions that need approval. Do not independently authorize the next brick.
- Keep changes focused. Do not add unrelated features, dependencies, sweeping refactors or speculative abstractions.
- Preserve existing user work. Do not delete or overwrite unrelated files. Do not deploy, push, publish or introduce paid external services unless explicitly authorized.

## Knowledge and content

- Distinguish concepts from the categories in which they appear and the rendering logic that implements them.
- Preserve a stable concept identity and avoid duplicate definitions.
- Prefer comparable examples with controlled subject and context.
- Label approximate previews and uncertain annotations honestly.
- Record provenance, usage rights and any AI-generated status for assets; do not assume an image is reusable merely because it is online.
- Validate content for factual accuracy, especially when no specialist has reviewed it.
- Keep knowledge files readable by humans and predictable for machines.

## Documentation conventions

- Use lowercase kebab-case names for ordinary files and folders, with standard root filenames such as README.md and AGENTS.md retained.
- Number specifications in execution order (001, 002, etc.); use meaningful names for concepts rather than sequence numbers.
- Use stable IDs for records once the schema is approved. Do not infer identity solely from display names or directory location.
- Link to authoritative content rather than copying it. Use relative Markdown links.
- State status, scope, dependencies, acceptance criteria and exclusions in each specification.
- Record substantive architectural decisions in the decision log, including their status, rationale and consequences.
- Keep documentation current in the same change that affects it.

## Validation and reporting

- Add suitable automated checks when implementation begins.
- Run available checks and report the actual outcome. Distinguish untested behavior from verified behavior.
- Demonstrate how the deliverable satisfies its acceptance criteria.
- Update milestone status only when supported by evidence and product-owner approval where required.
- Summarize changes, checks, limitations and next recommended action.
- Keep commits scoped to the requested work; ask before committing if not authorized.

## Prototype-driven development

The owner provisionally accepted [01B](docs/conceptual-model.md) as a working model. Test it through bounded prototypes before deciding on a production schema. Keep each prototype, temporary content and assets under its own experiments directory. Document the question, evidence, asset origin, rights, AI status, checks and limitations. Preserve 01A research and keep provisional data out of the approved library.

Preserve the working [Explorer](experiments/concept-explorer/README.md). [Prototype 02](specs/002-prototype-composer.md) shares its static site and gallery content. Keep Composer features in site/composer within that experiment. Stop for visual feedback. No production stack, schema, Inspector, authentication or database is authorized.

Resume 01C only with explicit owner authorization. Schema approval remains a separate gate before 01D.
